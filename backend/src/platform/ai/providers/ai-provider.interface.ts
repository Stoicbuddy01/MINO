import type { GenerationOptions, GenerationResult } from '../types/ai.types';

export interface AIProvider {
  id: string;
  name: string;
  isAvailable(): boolean;
  generateText(prompt: string, options?: GenerationOptions): Promise<GenerationResult>;
}
