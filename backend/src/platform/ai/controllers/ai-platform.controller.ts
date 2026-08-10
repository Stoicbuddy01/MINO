import { Response } from 'express';
import { AuthRequest } from '@domains/auth/middleware/auth.middleware';
import { aiGateway } from '../gateway/ai.gateway';
import { agentFramework } from '../agents/agent-framework';
import { toolRegistry } from '../tools/tool-registry';
import { sendSuccess, sendError } from '@shared/apiResponse';

export const aiPlatformController = {
  /**
   * POST /api/ai/chat
   */
  async chat(req: AuthRequest, res: Response): Promise<any> {
    try {
      if (!req.user) return sendError(res, 'UNAUTHORIZED', 'Not authenticated', 401);
      const { prompt, systemPrompt, model } = req.body;
      if (!prompt) return sendError(res, 'VALIDATION_ERROR', 'Prompt string is required', 400);

      const result = await aiGateway.generateText(prompt, { systemPrompt, model });
      return sendSuccess(res, result, 200, 'AI generation completed');
    } catch (err: any) {
      return sendError(res, 'INTERNAL_ERROR', err.message, 500);
    }
  },

  /**
   * POST /api/ai/agent/:id
   */
  async executeAgent(req: AuthRequest, res: Response): Promise<any> {
    try {
      if (!req.user) return sendError(res, 'UNAUTHORIZED', 'Not authenticated', 401);
      const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
      const { message, context } = req.body;

      const agentResponse = await agentFramework.executeAgent({
        agentId: id as any,
        candidateId: req.user.userId,
        userMessage: message || 'Please analyze my profile and give me top 3 career recommendations.',
        context,
      });

      return sendSuccess(res, agentResponse, 200, 'Agent task completed');
    } catch (err: any) {
      return sendError(res, 'INTERNAL_ERROR', err.message, 500);
    }
  },

  /**
   * GET /api/ai/providers
   */
  async listProviders(req: AuthRequest, res: Response): Promise<any> {
    try {
      const providers = aiGateway.getAvailableProviders();
      return sendSuccess(res, { providers }, 200, 'Available AI providers');
    } catch (err: any) {
      return sendError(res, 'INTERNAL_ERROR', err.message, 500);
    }
  },

  /**
   * GET /api/ai/tools
   */
  async listTools(req: AuthRequest, res: Response): Promise<any> {
    try {
      const tools = toolRegistry.listTools().map((t) => ({
        name: t.name,
        description: t.description,
        parameters: t.parameters,
      }));
      return sendSuccess(res, { tools }, 200, 'Registered AI tools');
    } catch (err: any) {
      return sendError(res, 'INTERNAL_ERROR', err.message, 500);
    }
  },
};
