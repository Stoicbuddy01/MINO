import type { EligibilityResult, ApprovalMode } from '../types/auto-apply.types';
import type { JobV2 } from '../../jobs-v2/types/jobs-v2.types';
import type { CandidateContext } from '../../personalization/types/personalization.types';
import { careerIntelligenceEngine } from '../../jobs-v2/engines/career-intelligence.engine';
import { logger } from '@shared/logger';

export class EligibilityEngine {
  /**
   * Evaluate whether a candidate is eligible to auto-apply for a given job.
   * Leverages the AI Career Intelligence Engine for deterministic match scoring & readiness gating.
   */
  public evaluate(job: JobV2, context: CandidateContext): EligibilityResult {
    const report = careerIntelligenceEngine.generateReport(job, context);
    const reasonCodes: string[] = [];

    const matchScore = report.matchScore;
    const readinessLevel = report.readiness.level;
    const atsScore = report.atsAnalysis.atsScore;

    // Gating Criteria for Auto Apply:
    // 1. Overall Match Score >= 75
    // 2. Readiness Level is READY_TO_APPLY or NEEDS_RESUME_IMPROVEMENT
    // 3. ATS Compatibility Score >= 70
    // 4. Job is not already applied

    if (job.applicationStatus && ['APPLIED', 'REJECTED'].includes(job.applicationStatus)) {
      return {
        jobId: job.id,
        candidateId: context.candidateId || '',
        eligible: false,
        score: 0,
        reasonCodes: ['ALREADY_APPLIED_OR_REJECTED'],
        approvalMode: this.resolveApprovalMode(context, readinessLevel),
      };
    }

    if (matchScore >= 75) {
      reasonCodes.push('HIGH_MATCH_SCORE');
    } else {
      reasonCodes.push('LOW_MATCH_SCORE');
    }

    if (['READY_TO_APPLY', 'NEEDS_RESUME_IMPROVEMENT'].includes(readinessLevel)) {
      reasonCodes.push('READINESS_QUALIFIED');
    } else {
      reasonCodes.push(`READINESS_${readinessLevel}`);
    }

    if (atsScore >= 70) {
      reasonCodes.push('ATS_COMPATIBILITY_HIGH');
    } else {
      reasonCodes.push('ATS_COMPATIBILITY_LOW');
    }

    const eligible = matchScore >= 75 && ['READY_TO_APPLY', 'NEEDS_RESUME_IMPROVEMENT'].includes(readinessLevel) && atsScore >= 70;

    logger.info(`[EligibilityEngine] Job ${job.id} (${job.companyName} - ${job.roleTitle}): Score=${matchScore}, Readiness=${readinessLevel}, ATS=${atsScore}, Eligible=${eligible}`);

    return {
      jobId: job.id,
      candidateId: context.candidateId || '',
      eligible,
      score: matchScore,
      reasonCodes,
      approvalMode: this.resolveApprovalMode(context, readinessLevel),
    };
  }

  private resolveApprovalMode(context: CandidateContext, readinessLevel: string): ApprovalMode {
    if (readinessLevel === 'READY_TO_APPLY' && (context.readiness?.overall || 0) >= 80) return 'FULLY_AUTOMATIC';
    if (readinessLevel === 'NEEDS_RESUME_IMPROVEMENT' || (context.readiness?.overall || 0) >= 70) return 'SEMI_AUTOMATIC';
    return 'MANUAL';
  }
}

export const eligibilityEngine = new EligibilityEngine();
