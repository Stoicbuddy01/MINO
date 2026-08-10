import { personalizationService } from '../../personalization/services/personalization.service';
import { nextBestActionEngine } from '../engines/next-best-action.engine';
import { aiGateway } from '../../../platform/ai/gateway/ai.gateway';
import type { DailyBriefingPayload, AIChatMessage, CareerInsight } from '../types/ai-coach.types';
import { logger } from '@shared/logger';

const chatHistoryStore = new Map<string, AIChatMessage[]>();

export class AICoachService {
  /**
   * Fetch daily morning briefing payload
   */
  public async getDailyBriefing(candidateId: string): Promise<DailyBriefingPayload> {
    const context = await personalizationService.getCandidateContext(candidateId);
    const nextBestActions = nextBestActionEngine.generateNextBestActions(context);

    return {
      candidateId,
      aiGreeting: context.aiContext?.coachGreeting || `Good morning! You're tracking at ${context.readiness.overall}% readiness.`,
      overallReadiness: context.readiness.overall,
      targetRole: context.targetRole.roleName,
      targetCompany: context.targetCompany.companyName,
      nextBestActions,
      todaysRevisionTopics: context.learningContext?.spacedRevisionDueToday || ['System Architecture', 'Graphs & DP'],
      recommendedOA: context.oaContext?.recommendedMockOA || 'Google OA Mock 2026',
      recommendedJobsCount: context.jobsContext?.matchedJobCount || 14,
      generatedAt: new Date().toISOString(),
    };
  }

  /**
   * Conversational chat endpoint grounded on PPE CandidateContext
   */
  public async chatWithCoach(candidateId: string, userMessage: string): Promise<AIChatMessage> {
    logger.info(`[AICoachService] Candidate ${candidateId} sent message: "${userMessage}"`);
    const context = await personalizationService.getCandidateContext(candidateId);

    const history = chatHistoryStore.get(candidateId) || [];
    const userMsg: AIChatMessage = {
      id: `msg_${Date.now()}_u`,
      sender: 'USER',
      text: userMessage,
      timestamp: new Date().toISOString(),
    };
    history.push(userMsg);

    // Call AI Gateway with grounded CandidateContext
    const systemPrompt = `You are an elite AI Career Coach mentoring a candidate. Candidate Persona: ${context.persona}. Target Role: ${context.targetRole.roleName}. Target Company: ${context.targetCompany.companyName}. Overall Readiness: ${context.readiness.overall}%. Provide actionable, encouraging, and specific advice grounded on platform readiness data. Keep responses under 4 sentences.`;

    let replyText = `For target role ${context.targetRole.roleName} at ${context.targetCompany.companyName}, focus on mastering your top missing skill gaps and completing the Google OA Mock Assessment today.`;
    try {
      const aiResult = await aiGateway.generateText(userMessage, { systemPrompt });
      if (aiResult.text) replyText = aiResult.text;
    } catch (err: any) {
      logger.warn(`[AICoachService] AI Gateway fallback: ${err.message}`);
    }

    const coachMsg: AIChatMessage = {
      id: `msg_${Date.now()}_c`,
      sender: 'COACH',
      text: replyText,
      timestamp: new Date().toISOString(),
      advisorType: 'CAREER_STRATEGIST',
    };
    history.push(coachMsg);
    chatHistoryStore.set(candidateId, history);

    return coachMsg;
  }

  /**
   * Fetch proactive insights
   */
  public async getInsights(candidateId: string): Promise<CareerInsight[]> {
    const context = await personalizationService.getCandidateContext(candidateId);
    return [
      {
        id: 'ins_01',
        category: 'READINESS',
        title: 'Placement Readiness Increased',
        description: `Your overall readiness score improved to ${context.readiness.overall}% after completing recent skill modules.`,
        metricChange: '+6%',
        type: 'POSITIVE',
      },
      {
        id: 'ins_02',
        category: 'ATS',
        title: 'Resume Bullet Impact Optimization',
        description: 'Quantified metrics added to experience section raised ATS match probability for FAANG target roles.',
        metricChange: '+12%',
        type: 'POSITIVE',
      },
      {
        id: 'ins_03',
        category: 'LEARNING',
        title: 'Spaced Revision Recommended',
        description: 'Graph traversal and DP subproblem concepts are due for spaced revision to maintain strength score.',
        type: 'NEUTRAL',
      },
    ];
  }
}

export const aiCoachService = new AICoachService();
