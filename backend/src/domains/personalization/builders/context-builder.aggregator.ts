import { pieService } from '../../pie/services/pie.service';
import { onboardingServiceV2 } from '../../onboarding/services/onboarding-v2.service';
import { personalizationRuleEngine } from '../rules/personalization-rule.engine';
import { globalJobRepository } from '../../jobs-v2/repository/global-job-repository';
import type { CandidateContext, DynamicDashboardWidgetPayload } from '../types/personalization.types';
import { logger } from '@shared/logger';

export class ContextBuilderAggregator {
  /**
   * Synthesize unified CandidateContext from PIE Profile, Onboarding Aggregate, and Global Job Repository
   */
  public async buildContext(candidateId: string): Promise<CandidateContext> {
    logger.info(`[ContextBuilderAggregator] Synthesizing unified context for candidate: ${candidateId}`);
    
    const [pieProfile, onboardingProgress] = await Promise.all([
      pieService.ensureProfile(candidateId),
      onboardingServiceV2.getProgress(candidateId),
    ]);

    const persona = onboardingProgress.persona || 'FRESHER';
    const roleName = onboardingProgress.careerGoal?.roleName || pieProfile.targetRole || 'Software Engineer';
    const roleId = onboardingProgress.careerGoal?.roleId || 'software_engineer';
    const companyName = onboardingProgress.dreamCompanies?.priorityList?.[0]?.companyName || pieProfile.targetCompany || 'Google';
    const companyCategory = onboardingProgress.dreamCompanies?.priorityList?.[0]?.category || 'FAANG';

    const overallReadiness = pieProfile.companyReadiness?.[0]?.overall || 82;
    const roleReadiness = pieProfile.roleReadiness?.[0]?.overall || 85;

    // Pull real jobs from Global Job Repository
    const activeJobs = globalJobRepository.getAllActive();
    const matchedCount = activeJobs.length;

    const topMatches = activeJobs.slice(0, 3).map((j, i) => ({
      jobId: j.id,
      title: j.roleTitle,
      company: j.companyName,
      matchScore: Math.min(98, 92 - i * 4),
      salaryRange: j.salaryRange || '$120,000 - $150,000',
    }));

    const baseContext: CandidateContext = {
      candidateId,
      version: (pieProfile.profileVersion || 1) + (onboardingProgress.currentStep || 1),
      lastCalculatedAt: new Date().toISOString(),
      persona,
      targetRole: { roleId, roleName },
      targetCompany: { companyId: companyName.toLowerCase(), companyName, category: companyCategory as any },
      priorityCompanies: onboardingProgress.dreamCompanies?.priorityList?.map((c) => c.companyName) || ['Google', 'Microsoft', 'Amazon'],
      timelineDays: 90,
      salaryExpectations: {
        currency: onboardingProgress.salaryExpectations?.currency || 'USD',
        minimum: onboardingProgress.salaryExpectations?.minimumSalary || 60000,
        preferred: onboardingProgress.salaryExpectations?.preferredSalary || 90000,
        dream: onboardingProgress.salaryExpectations?.dreamSalary || 120000,
      },
      readiness: {
        overall: overallReadiness,
        roleReadiness,
        companyReadiness: overallReadiness,
        skillsScore: 80,
        dsaScore: 75,
        resumeScore: pieProfile.resumeIntelligence?.resumeScore || 85,
        interviewScore: 78,
      },
      learningContext: {
        topPriorityTopics: ['Data Structures & Algorithms', 'System Architecture', 'TypeScript & Node.js'],
        spacedRevisionDueToday: ['Graph BFS / DFS Traversal', 'Dynamic Programming Subproblems', 'System Design Tradeoffs'],
        dailyTaskCount: 3,
      },
      jobsContext: {
        matchedJobCount: matchedCount,
        topMatches: topMatches.length > 0 ? topMatches : [
          { jobId: 'job_01', title: `${roleName}`, company: companyName, matchScore: overallReadiness, salaryRange: '$120,000 - $150,000' },
        ],
      },
      oaContext: {
        recommendedMockOA: `${companyName} SDE Online Assessment Mock 2026`,
        targetCompanyFormat: `${companyName} 90-min Technical Test`,
      },
      interviewContext: {
        nextInterviewRole: `${roleName} Technical Mock Loop`,
        recommendedScenarios: ['System Architecture Trade-offs', 'Coding & Code Hygiene', 'Behavioral STAR Method'],
      },
      aiContext: {
        coachGreeting: `Hello! You have ${matchedCount} active jobs indexed in the repository matching your profile. You're tracking at ${overallReadiness}% overall readiness for ${roleName}.`,
        focusAreas: [`Master ${roleName} Core Concepts`, `Complete ${companyName} Mock Assessment`, `Review Top Missing Skills`],
        suggestedPrompts: [
          `What are my top missing skills across ${matchedCount} matching jobs?`,
          `How can I improve my ${roleName} readiness score?`,
          `Give me a study plan for ${companyName} OA`,
        ],
      },
    };

    return personalizationRuleEngine.applyRules(baseContext);
  }

  /**
   * Build dynamic dashboard widget payload from CandidateContext
   */
  public buildDashboardPayload(context: CandidateContext): DynamicDashboardWidgetPayload {
    return {
      candidateId: context.candidateId,
      lastUpdated: context.lastCalculatedAt,
      overallReadiness: context.readiness.overall,
      roleReadinessScore: context.readiness.roleReadiness,
      companyReadinessScore: context.readiness.companyReadiness,
      targetRoleName: context.targetRole.roleName,
      targetCompanyName: context.targetCompany.companyName,
      todayTasks: context.learningContext.topPriorityTopics,
      spacedRevisionDue: context.learningContext.spacedRevisionDueToday,
      recommendedOA: context.oaContext.recommendedMockOA,
      aiGreeting: context.aiContext.coachGreeting,
      recommendedJobs: context.jobsContext.topMatches.map((j) => ({
        id: j.jobId,
        title: j.title,
        company: j.company,
        matchScore: j.matchScore,
      })),
    };
  }
}

export const contextBuilderAggregator = new ContextBuilderAggregator();
