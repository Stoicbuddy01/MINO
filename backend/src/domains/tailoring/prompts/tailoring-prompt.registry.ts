import type { Resume } from '@shared-types/resume';
import { buildTailoringPrompt } from './tailoring-analysis.prompt';

export type PromptBuilderFn = (resume: Resume, jobDescription: string) => string;

export const TAILORING_PROMPTS = {
  CURRENT: '1.0.0',
  VERSIONS: {
    '1.0.0': buildTailoringPrompt,
  } as Record<string, PromptBuilderFn>,
};

export class TailoringPromptRegistry {
  private static instance: TailoringPromptRegistry;

  public static readonly CURRENT_VERSION = TAILORING_PROMPTS.CURRENT;

  private constructor() {}

  public static getInstance(): TailoringPromptRegistry {
    if (!TailoringPromptRegistry.instance) {
      TailoringPromptRegistry.instance = new TailoringPromptRegistry();
    }
    return TailoringPromptRegistry.instance;
  }

  public getPrompt(version: string, resume: Resume, jobDescription: string): { prompt: string; version: string } {
    const builder = TAILORING_PROMPTS.VERSIONS[version] || TAILORING_PROMPTS.VERSIONS[TAILORING_PROMPTS.CURRENT];
    const actualVersion = TAILORING_PROMPTS.VERSIONS[version] ? version : TAILORING_PROMPTS.CURRENT;
    return {
      prompt: builder(resume, jobDescription),
      version: actualVersion,
    };
  }
}

export const tailoringPromptRegistry = TailoringPromptRegistry.getInstance();
export default tailoringPromptRegistry;
