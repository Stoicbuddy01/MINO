import { intentDetectorEngine } from '../engines/intent-detector.engine';
import { copilotContextBuilder } from '../engines/copilot-context-builder';
import { copilotReasoningEngine } from '../engines/copilot-reasoning.engine';
import { careerHealthEngine } from '../engines/career-health.engine';
import { proactiveCopilotService } from './proactive-copilot.service';
import { copilotMemoryStore } from './copilot-memory.store';
import type {
  CopilotReasoningResult,
  CareerHealthScore,
  DailyBriefing,
  CareerGoal,
  CopilotDashboardPayload,
} from '../types/copilot.types';
import { logger } from '@shared/logger';

// ═══════════════════════════════════════════════════════════════
// AI Career Copilot Service — Central Intelligence Layer
// ═══════════════════════════════════════════════════════════════

export class CopilotService {
  /**
   * Process candidate query through Copilot Pipeline:
   * Query -> Intent -> Deep Context -> Reasoning -> Action Planner -> Response & Memory
   */
  public async chat(candidateId: string, userQuery: string): Promise<CopilotReasoningResult> {
    const intent = intentDetectorEngine.detectIntent(userQuery);
    const deepCtx = await copilotContextBuilder.buildDeepContext(candidateId);
    const reasoning = copilotReasoningEngine.generateReasoning(intent, deepCtx);

    copilotMemoryStore.saveTurn(candidateId, userQuery, reasoning);
    logger.info(`[CopilotService] Processed query for candidate ${candidateId} (Intent: ${intent})`);

    return reasoning;
  }

  /**
   * Get 7-factor Career Health Score
   */
  public async getCareerHealth(candidateId: string): Promise<CareerHealthScore> {
    const deepCtx = await copilotContextBuilder.buildDeepContext(candidateId);
    return careerHealthEngine.calculateHealth(deepCtx);
  }

  /**
   * Get Daily Briefing for candidate
   */
  public async getDailyBriefing(candidateId: string): Promise<DailyBriefing> {
    const deepCtx = await copilotContextBuilder.buildDeepContext(candidateId);
    const proactiveRecs = proactiveCopilotService.generateProactiveRecommendations(deepCtx);

    const targetRole = deepCtx.candidateContext.targetRole?.roleName || 'Software Engineer';
    const targetCompany = deepCtx.candidateContext.targetCompany?.companyName || 'Google';

    return {
      date: new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' }),
      greeting: `Good morning! You're on a ${deepCtx.learningDashboard.progress.learningStreakDays}-day learning streak targeting ${targetCompany} for ${targetRole}.`,
      newMatchingJobsCount: deepCtx.activeJobsCount,
      activeApplicationsCount: deepCtx.applications.length,
      upcomingInterviewCount: deepCtx.applications.filter((a) => a.currentState.includes('INTERVIEW')).length,
      learningStreakDays: deepCtx.learningDashboard.progress.learningStreakDays,
      topPriorityTask: proactiveRecs[0],
      dailyCareerTip: `Tailoring your resume impact metrics for ${targetRole} positions increases your interview callback rate by up to 3.2x.`,
    };
  }

  /**
   * Get active Career Goals
   */
  public async getCareerGoals(candidateId: string): Promise<CareerGoal[]> {
    const deepCtx = await copilotContextBuilder.buildDeepContext(candidateId);
    const role = deepCtx.candidateContext.targetRole?.roleName || 'Software Engineer';
    const company = deepCtx.candidateContext.targetCompany?.companyName || 'Google';

    return [
      {
        id: 'goal_1',
        targetRole: role,
        targetCompany: company,
        readinessPercentage: 86,
        estimatedCompletionDate: '30 Days',
        remainingTasks: [
          `Master ${deepCtx.topMissingSkills[0] || 'Performance Optimization'}`,
          `Reach 92% ATS score for ${company}`,
          'Complete 2 full AI Mock Technical Interviews',
        ],
        status: 'IN_PROGRESS',
      },
    ];
  }

  /**
   * Get full Copilot Dashboard Payload
   */
  public async getDashboardPayload(candidateId: string): Promise<CopilotDashboardPayload> {
    const [deepCtx, careerHealth, dailyBriefing, activeGoals] = await Promise.all([
      copilotContextBuilder.buildDeepContext(candidateId),
      this.getCareerHealth(candidateId),
      this.getDailyBriefing(candidateId),
      this.getCareerGoals(candidateId),
    ]);

    const proactiveRecommendations = proactiveCopilotService.generateProactiveRecommendations(deepCtx);

    const timeline = [
      { stage: 'Resume Platform', title: 'ATS Resume Tailored (85% Score)', status: 'COMPLETED' as const },
      { stage: 'Learning Platform', title: `${deepCtx.topMissingSkills[0] || 'Docker'} Module In Progress`, status: 'IN_PROGRESS' as const },
      { stage: 'Application Workspace', title: 'Apply to Top Matching Jobs', status: 'UPCOMING' as const },
      { stage: 'Interview Intelligence', title: 'AI Mock System Design Interview', status: 'UPCOMING' as const },
      { stage: 'Career Goal', title: `Interview at ${dailyBriefing.greeting.includes('Google') ? 'Google' : 'Target Company'}`, status: 'UPCOMING' as const },
    ];

    return {
      careerHealth,
      dailyBriefing,
      activeGoals,
      proactiveRecommendations,
      timeline,
    };
  }
}

export const copilotService = new CopilotService();
