import type { AIProvider } from './ai-provider.interface';
import type { GenerationOptions, GenerationResult } from '../types/ai.types';
import Groq from 'groq-sdk';
import { env } from '@config/env';

export class GroqProvider implements AIProvider {
  public id = 'groq';
  public name = 'Groq Llama-3 Fast Inference';
  private groqClient: Groq | null = null;

  constructor() {
    const apiKey = (process.env.GROQ_API_KEYS || process.env.GROQ_API_KEY || '')
      .split(',')
      .map((key) => key.trim())
      .find(Boolean);
    if (apiKey) {
      this.groqClient = new Groq({ apiKey });
    }
  }

  public isAvailable(): boolean {
    return !!this.groqClient;
  }

  public async generateText(prompt: string, options?: GenerationOptions): Promise<GenerationResult> {
    const startTime = Date.now();
    if (!this.groqClient) {
      throw new Error('Groq provider is not initialized (missing GROQ_API_KEY)');
    }

    const model = options?.model || env.GROQ_MODEL;
    const completion = await this.groqClient.chat.completions.create({
      messages: [
        ...(options?.systemPrompt ? [{ role: 'system' as const, content: options.systemPrompt }] : []),
        { role: 'user' as const, content: prompt },
      ],
      model,
      temperature: options?.temperature ?? 0.7,
      max_tokens: options?.maxTokens ?? 1024,
    });

    const latencyMs = Date.now() - startTime;
    const responseText = completion.choices[0]?.message?.content || '';
    const usage = completion.usage;

    return {
      text: responseText,
      providerId: this.id,
      model,
      promptTokens: usage?.prompt_tokens || Math.ceil(prompt.length / 4),
      completionTokens: usage?.completion_tokens || Math.ceil(responseText.length / 4),
      totalTokens: usage?.total_tokens || Math.ceil((prompt.length + responseText.length) / 4),
      latencyMs,
      cached: false,
    };
  }
}

export const groqProvider = new GroqProvider();
