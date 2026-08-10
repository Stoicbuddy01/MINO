import { aiGateway } from '../gateway/ai.gateway';
import { toolRegistry } from '../tools/tool-registry';
import type { AgentTaskRequest, AgentTaskResponse } from '../types/ai.types';
import { logger } from '@shared/logger';

export class AgentFramework {
  /**
   * Execute an agent task loop with tool execution and multi-step reasoning
   */
  public async executeAgent(request: AgentTaskRequest): Promise<AgentTaskResponse> {
    const startTime = Date.now();
    const toolCallsExecuted: string[] = [];

    // System instruction per agent role
    let systemPrompt = 'You are an expert AI Career Operating System assistant.';
    if (request.agentId === 'career-coach') {
      systemPrompt =
        'You are the Lead AI Career Coach. Consume the candidate profile and timeline to provide strategic, actionable career guidance.';
    } else if (request.agentId === 'resume-reviewer') {
      systemPrompt =
        'You are an expert ATS Resume Auditor. Analyze resume bullet points for quantitative impact, strong action verbs, and keyword optimization.';
    } else if (request.agentId === 'interview-coach') {
      systemPrompt =
        'You are a Senior Technical Interviewer at a Tier-1 tech company. Conduct realistic mock interview questions and evaluate candidate responses.';
    }

    // Automatically inspect candidate profile using registered tool
    let profileContext = '';
    const profileTool = toolRegistry.getTool('get_candidate_profile');
    if (profileTool) {
      try {
        const profileData = await profileTool.execute({}, request.candidateId);
        toolCallsExecuted.push('get_candidate_profile');
        profileContext = `\nCandidate Profile Context:\n${JSON.stringify(profileData, null, 2)}`;
      } catch (err: any) {
        logger.warn(`[AgentFramework] Could not fetch profile context: ${err.message}`);
      }
    }

    const fullPrompt = `${request.userMessage}\n${profileContext}`;

    const generation = await aiGateway.generateText(fullPrompt, {
      systemPrompt,
      temperature: 0.7,
    });

    const latencyMs = Date.now() - startTime;
    const estimatedCostUsd = (generation.totalTokens / 1000) * 0.002;

    return {
      agentId: request.agentId,
      reply: generation.text,
      toolCallsExecuted,
      telemetry: {
        latencyMs,
        tokensUsed: generation.totalTokens,
        estimatedCostUsd,
      },
    };
  }
}

export const agentFramework = new AgentFramework();
