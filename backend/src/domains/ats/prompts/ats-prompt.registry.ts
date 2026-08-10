import type { Resume } from '@shared-types/resume';
import { buildAtsPrompt } from './ats-analysis.prompt';

export type PromptBuilderFn = (resume: Resume, jobDescription: string) => string;

export const ATS_PROMPTS = {
  CURRENT: '2.0.0',
  VERSIONS: {
    '2.0.0': buildAtsPrompt
  } as Record<string, PromptBuilderFn>
};

export class AtsPromptRegistry {
  private static instance: AtsPromptRegistry;
  
  public static readonly CURRENT_VERSION = ATS_PROMPTS.CURRENT;

  private constructor() {}

  public static getInstance(): AtsPromptRegistry {
    if (!AtsPromptRegistry.instance) {
      AtsPromptRegistry.instance = new AtsPromptRegistry();
    }
    return AtsPromptRegistry.instance;
  }

  /**
   * Gets a prompt built using the specified version.
   * Falls back to CURRENT_VERSION if the requested version is not found.
   */
  public getPrompt(version: string, resume: Resume, jobDescription: string): { prompt: string; version: string } {
    const builder = ATS_PROMPTS.VERSIONS[version] || ATS_PROMPTS.VERSIONS[ATS_PROMPTS.CURRENT];
    const actualVersion = ATS_PROMPTS.VERSIONS[version] ? version : ATS_PROMPTS.CURRENT;
    return {
      prompt: builder(resume, jobDescription),
      version: actualVersion,
    };
  }

  // Preserve register method for backward compatibility
  public register(version: string, builder: PromptBuilderFn): void {
    ATS_PROMPTS.VERSIONS[version] = builder;
  }
}

export const atsPromptRegistry = AtsPromptRegistry.getInstance();
export default atsPromptRegistry;
