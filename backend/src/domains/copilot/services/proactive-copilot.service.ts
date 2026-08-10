import type { CopilotActionItem } from '../types/copilot.types';
import type { DeepCopilotContext } from '../engines/copilot-context-builder';

// ═══════════════════════════════════════════════════════════════
// Proactive Copilot Service — Generates Automatic Alerts & Actions
// ═══════════════════════════════════════════════════════════════

export class ProactiveCopilotService {
  /**
   * Generate proactive recommendations without waiting for user query
   */
  public generateProactiveRecommendations(ctx: DeepCopilotContext): CopilotActionItem[] {
    const actions: CopilotActionItem[] = [];
    const topMissing = ctx.topMissingSkills[0] || 'Docker';

    // 1. High-Priority Learning Action
    actions.push({
      id: 'pro_act_1',
      title: `Complete ${topMissing} Mastery Module`,
      category: 'LEARNING',
      priority: 'HIGH',
      estimatedMinutes: 60,
      expectedBenefit: `Bridge top missing skill gap across ${ctx.activeJobsCount} indexed job postings.`,
      targetUrl: '/app/learning',
    });

    // 2. High-Match Job Application
    actions.push({
      id: 'pro_act_2',
      title: `Apply to top matching jobs for ${ctx.candidateContext.targetRole?.roleName || 'Software Engineer'}`,
      category: 'APPLICATION',
      priority: 'HIGH',
      estimatedMinutes: 15,
      expectedBenefit: 'Maintain active interview pipeline velocity.',
      targetUrl: '/app/jobs',
    });

    // 3. Interview Mock Preparation
    actions.push({
      id: 'pro_act_3',
      title: `Practice System Design Mock Interview for ${ctx.candidateContext.targetCompany?.companyName || 'Google'}`,
      category: 'INTERVIEW',
      priority: 'MEDIUM',
      estimatedMinutes: 45,
      expectedBenefit: 'Improves technical response depth and system architecture confidence.',
      targetUrl: '/app/interview',
    });

    return actions;
  }
}

export const proactiveCopilotService = new ProactiveCopilotService();
