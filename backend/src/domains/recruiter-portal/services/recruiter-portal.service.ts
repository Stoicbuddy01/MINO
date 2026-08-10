import { applicationService } from '../../applications/services/application.service';
import { personalizationService } from '../../personalization/services/personalization.service';
import { aiGateway } from '../../../platform/ai/gateway/ai.gateway';
import type {
  RecruiterJobPost,
  PipelineCandidateCard,
  CandidatePipelineStage,
  AICandidateSummary,
} from '../types/recruiter.types';
import type { ApplicationState } from '../../applications/types/application.types';
import { logger } from '@shared/logger';

const jobStore = new Map<string, RecruiterJobPost[]>();

// Initialize default sample jobs
jobStore.set('org_default', [
  {
    id: 'job_rec_01',
    organizationId: 'org_default',
    title: 'Senior Frontend Engineer (React / TypeScript)',
    department: 'Engineering',
    location: 'San Francisco, CA (Remote)',
    employmentType: 'FULL_TIME',
    salaryRange: '$160,000 - $200,000',
    requiredSkills: ['React', 'TypeScript', 'State Management', 'TailwindCSS'],
    status: 'PUBLISHED',
    applicantCount: 18,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'job_rec_02',
    organizationId: 'org_default',
    title: 'AI Systems Engineer (LLM Integration)',
    department: 'AI Platform',
    location: 'New York, NY (Hybrid)',
    employmentType: 'FULL_TIME',
    salaryRange: '$180,000 - $230,000',
    requiredSkills: ['Python', 'LangChain', 'TypeScript', 'Node.js', 'Vector DB'],
    status: 'PUBLISHED',
    applicantCount: 12,
    createdAt: new Date().toISOString(),
  },
]);

export class RecruiterPortalService {
  /**
   * List organization jobs
   */
  public async getOrganizationJobs(orgId: string = 'org_default'): Promise<RecruiterJobPost[]> {
    return jobStore.get(orgId) || [];
  }

  /**
   * Create and publish a job posting
   */
  public async createJob(orgId: string = 'org_default', jobData: Partial<RecruiterJobPost>): Promise<RecruiterJobPost> {
    const jobs = await this.getOrganizationJobs(orgId);
    const newJob: RecruiterJobPost = {
      id: `job_rec_${Date.now()}`,
      organizationId: orgId,
      title: jobData.title || 'Software Engineer',
      department: jobData.department || 'Engineering',
      location: jobData.location || 'Remote',
      employmentType: jobData.employmentType || 'FULL_TIME',
      salaryRange: jobData.salaryRange || '$140,000 - $180,000',
      requiredSkills: jobData.requiredSkills || ['JavaScript', 'TypeScript'],
      status: 'PUBLISHED',
      applicantCount: 0,
      createdAt: new Date().toISOString(),
    };
    jobs.push(newJob);
    jobStore.set(orgId, jobs);
    return newJob;
  }

  /**
   * Fetch candidate pipeline Kanban cards for job
   */
  public async getCandidatePipeline(_jobId: string): Promise<Record<CandidatePipelineStage, PipelineCandidateCard[]>> {
    const mockCandidates: PipelineCandidateCard[] = [
      {
        applicationId: 'app_101',
        candidateId: 'cand_demo_01',
        candidateName: 'Alex Mercer',
        email: 'alex.mercer@example.com',
        matchScore: 92,
        atsScore: 88,
        currentStage: 'SHORTLISTED',
        appliedAt: new Date().toISOString(),
      },
      {
        applicationId: 'app_102',
        candidateId: 'cand_demo_02',
        candidateName: 'Jordan Vance',
        email: 'jordan.vance@example.com',
        matchScore: 84,
        atsScore: 81,
        currentStage: 'OA_ASSIGNED',
        appliedAt: new Date().toISOString(),
      },
      {
        applicationId: 'app_103',
        candidateId: 'cand_demo_03',
        candidateName: 'Taylor Morgan',
        email: 'taylor.morgan@example.com',
        matchScore: 95,
        atsScore: 91,
        currentStage: 'INTERVIEW_SCHEDULED',
        appliedAt: new Date().toISOString(),
      },
    ];

    const pipeline: Record<CandidatePipelineStage, PipelineCandidateCard[]> = {
      APPLIED: [],
      SHORTLISTED: [],
      OA_ASSIGNED: [],
      INTERVIEW_SCHEDULED: [],
      OFFER_RELEASED: [],
      REJECTED: [],
      HIRED: [],
    };

    for (const card of mockCandidates) {
      if (pipeline[card.currentStage]) {
        pipeline[card.currentStage].push(card);
      }
    }

    return pipeline;
  }

  /**
   * Update candidate pipeline stage in ALE
   */
  public async updateCandidateStage(
    applicationId: string,
    nextStage: CandidatePipelineStage
  ) {
    const aleStateMap: Record<CandidatePipelineStage, ApplicationState> = {
      APPLIED: 'APPLIED',
      SHORTLISTED: 'INTERESTED',
      OA_ASSIGNED: 'OA_SCHEDULED',
      INTERVIEW_SCHEDULED: 'INTERVIEW_SCHEDULED',
      OFFER_RELEASED: 'OFFER_RECEIVED',
      REJECTED: 'REJECTED',
      HIRED: 'ACCEPTED',
    };

    const targetAleState = aleStateMap[nextStage] || 'APPLIED';
    logger.info(`[RecruiterPortalService] Updating application ${applicationId} stage to ${nextStage} (ALE: ${targetAleState})`);

    return applicationService.transitionState(applicationId, targetAleState, `Recruiter moved candidate stage to ${nextStage}`);
  }

  /**
   * Generate AI Candidate Summary & Fit Report
   */
  public async getAICandidateSummary(candidateId: string): Promise<AICandidateSummary> {
    const context = await personalizationService.getCandidateContext(candidateId);

    return {
      candidateId,
      candidateName: 'Alex Mercer',
      overallMatchScore: context.readiness?.overall || 92,
      keyStrengths: ['Strong React / TypeScript architecture', 'High ATS Resume score (88%)', 'Proven system design readiness'],
      skillGaps: ['Advanced GraphQL schema optimization'],
      aiRecommendation: 'STRONG_HIRE',
      suggestedInterviewQuestions: [
        'How do you manage complex dynamic state in large React micro-frontends?',
        'Describe your approach to optimizing core web vitals and bundle size.',
      ],
      summaryText: `Candidate demonstrates strong technical alignment with target requirements. High readiness score (${context.readiness?.overall || 92}%) and proven background in React architecture.`,
    };
  }
}

export const recruiterPortalService = new RecruiterPortalService();
