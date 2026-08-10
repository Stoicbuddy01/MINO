import type { Resume } from '@shared-types/resume';
import { logger } from '@shared/logger';
import { getAIProvider } from '@domains/ai/providers/ai-provider.factory';
import { ATS_PROMPTS, atsPromptRegistry } from '../prompts/ats-prompt.registry';
import { atsResponseValidator, IAiAtsResult } from '../utils/ats-response-validator';

export interface IAiAnalysisResult {
  result: IAiAtsResult;
  analysisProvider: string;
  analysisModel: string;
  promptVersion: string;
}

export class AtsAiAnalyzerService {
  /**
   * Performs a full ATS analysis using the active configured AI Provider.
   * Retries once on validation failure with a lower temperature before throwing.
   */
  public async analyzeWithAI(
    resume: Resume,
    jobDescription: string,
    promptVersion = ATS_PROMPTS.CURRENT
  ): Promise<IAiAnalysisResult> {
    const provider = getAIProvider();
    const { prompt, version } = atsPromptRegistry.getPrompt(promptVersion, resume, jobDescription);

    logger.info('[ATS AI] Initiating analysis request', {
      provider: provider.name,
      model: provider.model,
      promptVersion: version,
      retryCount: 0
    });

    // Attempt 1
    try {
      const raw = await provider.generateJSON(prompt, { temperature: 0.2 });
      const validated = atsResponseValidator.validate(raw);
      logger.info('[ATS AI] Analysis completed successfully on attempt 1', {
        provider: provider.name,
        model: provider.model,
        promptVersion: version,
        score: validated.atsScore,
        annotationsCount: validated.annotations.length,
        retryCount: 0
      });

      return {
        result: validated,
        analysisProvider: provider.name,
        analysisModel: provider.model,
        promptVersion: version
      };
    } catch (firstError: any) {
      logger.warn('[ATS AI] First attempt failed. Retrying with lower temperature...', {
        provider: provider.name,
        model: provider.model,
        promptVersion: version,
        validationFailureReason: firstError.message,
        retryCount: 0
      });
    }

    // Attempt 2 (retry)
    try {
      const raw = await provider.generateJSON(prompt, { temperature: 0.1 });
      const validated = atsResponseValidator.validate(raw);
      logger.info('[ATS AI] Analysis completed successfully on retry', {
        provider: provider.name,
        model: provider.model,
        promptVersion: version,
        score: validated.atsScore,
        annotationsCount: validated.annotations.length,
        retryCount: 1
      });

      return {
        result: validated,
        analysisProvider: provider.name,
        analysisModel: provider.model,
        promptVersion: version
      };
    } catch (secondError: any) {
      logger.error('[ATS AI] Retry failed. Propagating error for local fallback.', {
        provider: provider.name,
        model: provider.model,
        promptVersion: version,
        validationFailureReason: secondError.message,
        retryCount: 1
      });
      throw secondError;
    }
  }
}

export const atsAiAnalyzerService = new AtsAiAnalyzerService();
export default atsAiAnalyzerService;
