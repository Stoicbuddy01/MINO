import { personalizationService } from '../../personalization/services/personalization.service';
import { jobsV2Service } from '../../jobs-v2/services/jobs-v2.service';
import { applicationService } from '../../applications/services/application.service';
import { eligibilityEngine } from '../engines/eligibility.engine';
import { coverLetterEngine } from '../engines/cover-letter.engine';
import { retryEngine } from '../engines/retry.engine';
import { submissionProviderRegistry } from '../providers/submission-provider.registry';
import type {
  AutoApplyQueueItem,
  AutoApplyRunResult,
  AutoApplyStats,
  SubmissionEvent,
  CoverLetterPayload,
} from '../types/auto-apply.types';
import { logger } from '@shared/logger';

const queueStore = new Map<string, AutoApplyQueueItem[]>();
const submissionEvents: SubmissionEvent[] = [];

export class AutoApplyService {
  /**
   * Run the full Auto-Apply evaluation pipeline for a candidate.
   * Consumes jobs from JobsV2Service (backed by JIP), evaluates eligibility
   * using PPE CandidateContext, generates cover letters via AI Platform,
   * routes submissions through the Provider Registry, and updates ALE.
   */
  public async runPipeline(candidateId: string): Promise<AutoApplyRunResult> {
    logger.info(`[AutoApplyService] Running Auto-Apply pipeline for candidate: ${candidateId}`);

    const context = await personalizationService.getCandidateContext(candidateId);
    const { jobs } = await jobsV2Service.getPersonalizedFeed(candidateId);

    let autoSubmitted = 0;
    let queuedForApproval = 0;
    let skipped = 0;

    const candidateQueue = queueStore.get(candidateId) || [];

    for (const job of jobs) {
      const eligibility = eligibilityEngine.evaluate(job, context);

      if (!eligibility.eligible) {
        skipped++;
        logger.info(`[AutoApplyService] Skipping job ${job.id}: ${eligibility.reasonCodes.join(', ')}`);
        continue;
      }

      const isFullyAuto = eligibility.approvalMode === 'FULLY_AUTOMATIC';
      const isSemiAutoHighMatch = eligibility.approvalMode === 'SEMI_AUTOMATIC' && eligibility.score >= 80;

      // Generate cover letter for all eligible jobs
      let coverLetter: CoverLetterPayload | undefined;
      try {
        coverLetter = await coverLetterEngine.generate(candidateId, job.id, job.companyName, job.roleTitle);
      } catch (err: any) {
        logger.warn(`[AutoApplyService] Cover letter generation failed for job ${job.id}: ${err.message}`);
      }

      if (isFullyAuto || isSemiAutoHighMatch) {
        // Direct auto-submission through Provider Registry
        const submissionResult = await submissionProviderRegistry.submit({
          candidateId,
          jobId: job.id,
          companyName: job.companyName,
          jobTitle: job.roleTitle,
          applyUrl: job.applyUrl,
          coverLetterText: coverLetter?.text,
        });

        const event: SubmissionEvent = {
          id: `evt_${Date.now()}_${job.id.slice(-4)}`,
          candidateId,
          jobId: job.id,
          companyName: job.companyName,
          jobTitle: job.roleTitle,
          providerName: submissionResult.providerName,
          submissionId: submissionResult.submissionId,
          confirmationReference: submissionResult.confirmationReference,
          status: submissionResult.success ? 'SUBMITTED' : 'FAILED',
          retryCount: 0,
          timestamp: new Date().toISOString(),
        };

        if (!submissionResult.success) {
          event.errorMessage = submissionResult.error || 'Provider submission failed';
          retryEngine.registerFailure(event);
        } else {
          // Register APPLIED state in ALE
          await applicationService.createApplication(candidateId, job.id, job.companyName, job.roleTitle, 'APPLIED');
          autoSubmitted++;
        }

        submissionEvents.push(event);
      } else {
        // Queue in Approval Center for manual candidate review
        const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(); // 24h expiry
        candidateQueue.push({
          id: `q_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
          candidateId,
          jobId: job.id,
          companyName: job.companyName,
          jobTitle: job.roleTitle,
          salaryRange: job.salaryRange,
          matchScore: eligibility.score,
          atsPredictionScore: Math.min(95, eligibility.score + 5),
          reason: `Match score ${eligibility.score}/100 — awaiting your approval to apply`,
          eligibilityReasonCodes: eligibility.reasonCodes,
          coverLetterPreview: coverLetter?.text?.substring(0, 180) + '...',
          status: 'PENDING_APPROVAL',
          createdAt: new Date().toISOString(),
          expiresAt,
        });
        queuedForApproval++;
      }
    }

    queueStore.set(candidateId, candidateQueue);

    return {
      runId: `run_${Date.now()}`,
      candidateId,
      totalEvaluated: jobs.length,
      totalEligible: autoSubmitted + queuedForApproval,
      autoSubmitted,
      queuedForApproval,
      skipped,
      timestamp: new Date().toISOString(),
    };
  }

  /**
   * Get pending applications in Approval Queue
   */
  public async getApprovalQueue(candidateId: string): Promise<AutoApplyQueueItem[]> {
    const list = queueStore.get(candidateId) || [];
    return list.filter((i) => i.status === 'PENDING_APPROVAL');
  }

  /**
   * Candidate approves a queued item for immediate submission
   */
  public async approveItem(queueItemId: string, candidateId: string) {
    const list = queueStore.get(candidateId) || [];
    const item = list.find((i) => i.id === queueItemId);
    if (!item) throw new Error('Queue item not found');

    item.status = 'APPROVED';

    const submissionResult = await submissionProviderRegistry.submit({
      candidateId,
      jobId: item.jobId,
      companyName: item.companyName,
      jobTitle: item.jobTitle,
      coverLetterText: item.coverLetterPreview,
    });

    if (!submissionResult.success) {
      item.status = 'FAILED';
      const event: SubmissionEvent = {
        id: `evt_${Date.now()}_${item.jobId.slice(-4)}`,
        candidateId,
        jobId: item.jobId,
        companyName: item.companyName,
        jobTitle: item.jobTitle,
        providerName: submissionResult.providerName,
        status: 'FAILED',
        errorMessage: submissionResult.error,
        retryCount: 0,
        timestamp: new Date().toISOString(),
      };
      retryEngine.registerFailure(event);
      submissionEvents.push(event);
      throw new Error(`Submission failed: ${submissionResult.error}`);
    }

    item.status = 'SUBMITTED';
    return applicationService.createApplication(candidateId, item.jobId, item.companyName, item.jobTitle, 'APPLIED');
  }

  /**
   * Reject a queued approval item
   */
  public async rejectItem(queueItemId: string, candidateId: string) {
    const list = queueStore.get(candidateId) || [];
    const item = list.find((i) => i.id === queueItemId);
    if (!item) throw new Error('Queue item not found');
    item.status = 'REJECTED';
    return { success: true };
  }

  /**
   * Get production Auto Apply stats from ALE + retry engine
   */
  public async getStats(candidateId: string): Promise<AutoApplyStats> {
    const queue = await this.getApprovalQueue(candidateId);
    const candidateApps = await applicationService.listCandidateApplications(candidateId);
    const appliedApps = candidateApps.filter((a) => a.currentState === 'APPLIED');
    const failedEvents = submissionEvents.filter((e) => e.candidateId === candidateId && e.status === 'FAILED');

    const today = new Date().toDateString();
    const submittedToday = submissionEvents.filter(
      (e) => e.candidateId === candidateId && e.status === 'SUBMITTED' && new Date(e.timestamp).toDateString() === today
    ).length;

    const submittedThisWeek = appliedApps.length;
    const totalSubmittedAllTime = appliedApps.length;
    const successRate =
      totalSubmittedAllTime + failedEvents.length > 0
        ? Math.round((totalSubmittedAllTime / (totalSubmittedAllTime + failedEvents.length)) * 100)
        : 100;

    return {
      submittedToday,
      submittedThisWeek,
      pendingApprovalCount: queue.length,
      failedCount: failedEvents.length,
      retryQueueSize: retryEngine.getQueueSize(),
      totalSubmittedAllTime,
      successRatePercentage: successRate,
    };
  }

  /**
   * Get submission events for a candidate
   */
  public getSubmissionEvents(candidateId: string): SubmissionEvent[] {
    return submissionEvents.filter((e) => e.candidateId === candidateId);
  }
}

export const autoApplyService = new AutoApplyService();
