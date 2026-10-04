import type { AIProvider } from './ai-provider.interface';
import type { GenerationOptions, GenerationResult } from '../types/ai.types';

export class GeminiProvider implements AIProvider {
  public id = 'gemini';
  public name = 'Google Gemini Multimodal';

  public isAvailable(): boolean {
    return !!process.env.GEMINI_API_KEY;
  }

  public async generateText(prompt: string, options?: GenerationOptions): Promise<GenerationResult> {
    if (!process.env.GEMINI_API_KEY) {
      throw new Error('Gemini provider is not initialized (missing GEMINI_API_KEY)');
    }

    throw new Error('Gemini provider is disabled. Configure Groq for AI generation.');
  }
}

export const geminiProvider = new GeminiProvider();
