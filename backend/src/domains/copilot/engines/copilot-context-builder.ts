import { personalizationService } from '../../personalization/services/personalization.service';
import { applicationService } from '../../applications/services/application.service';
import { globalJobRepository } from '../../jobs-v2/repository/global-job-repository';
import { learningPlatformService } from '../../learning/services/learning-platform.service';
import { interviewIntelligenceService } from '../../interview-prep/services/interview-intelligence.service';
import type { CandidateContext } from '../../personalization/types/personalization.types';
import type { ApplicationAggregate } from '../../applications/types/application.types';

export interface DeepCopilotContext {
  candidateContext: CandidateContext;
  applications: ApplicationAggregate[];
  activeJobsCount: number;
  learningDashboard: any;
  interviewAnalytics: any;
  topMissingSkills: string[];
}

export class CopilotContextBuilder {
  /**
   * Deeply assemble candidate context across all platform domains
   */
  public async buildDeepContext(candidateId: string): Promise<DeepCopilotContext> {
    const [context, apps, learningDashboard, interviewAnalytics] = await Promise.all([
      personalizationService.getCandidateContext(candidateId),
      applicationService.listCandidateApplications(candidateId),
      learningPlatformService.getLearningDashboard(candidateId),
      interviewIntelligenceService.getDashboard(candidateId),
    ]);

    const activeJobs = globalJobRepository.getAllActive();
    const topMissingSkills = learningDashboard.skillGapProfile.map((s: any) => s.skillName);

    return {
      candidateContext: context,
      applications: apps,
      activeJobsCount: activeJobs.length,
      learningDashboard,
      interviewAnalytics,
      topMissingSkills,
    };
  }
}

export const copilotContextBuilder = new CopilotContextBuilder();
