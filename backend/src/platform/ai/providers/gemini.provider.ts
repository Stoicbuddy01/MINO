import type { AIProvider } from './ai-provider.interface';
import type { GenerationOptions, GenerationResult } from '../types/ai.types';

export class GeminiProvider implements AIProvider {
  public id = 'gemini';
  public name = 'Google Gemini Multimodal';

  public isAvailable(): boolean {
    return !!process.env.GEMINI_API_KEY;
  }

  public async generateText(prompt: string, options?: GenerationOptions): Promise<GenerationResult> {
    const startTime = Date.now();
    if (!process.env.GEMINI_API_KEY) {
      throw new Error('Gemini provider is not initialized (missing GEMINI_API_KEY)');
    }

    const modelName = options?.model || 'gemini-1.5-pro';
    const latencyMs = Date.now() - startTime;
    const responseText = `[Gemini Response Placeholder] Generated response for prompt: ${prompt.slice(0, 50)}...`;

    return {
      text: responseText,
      providerId: this.id,
      model: modelName,
      promptTokens: Math.ceil(prompt.length / 4),
      completionTokens: Math.ceil(responseText.length / 4),
      totalTokens: Math.ceil((prompt.length + responseText.length) / 4),
      latencyMs,
      cached: false,
    };
  }
}

export const geminiProvider = new GeminiProvider();
