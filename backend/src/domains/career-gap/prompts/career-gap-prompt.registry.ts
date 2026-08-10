import type { Resume } from '@shared-types/resume';
import { buildCareerGapPrompt } from './career-gap-analysis.prompt';
import { ICareerGoal } from '../types/career-gap.types';

export type PromptBuilderFn = (
  resume: Resume,
  careerGoal: ICareerGoal,
  extractedResumeSkills: string[],
  roleTechSignals: string[]
) => string;

export const CAREER_GAP_PROMPTS = {
  CURRENT: '1.0.0',
  VERSIONS: {
    '1.0.0': buildCareerGapPrompt,
  } as Record<string, PromptBuilderFn>,
};

export class CareerGapPromptRegistry {
  private static instance: CareerGapPromptRegistry;

  public static readonly CURRENT_VERSION = CAREER_GAP_PROMPTS.CURRENT;

  private constructor() {}

  public static getInstance(): CareerGapPromptRegistry {
    if (!CareerGapPromptRegistry.instance) {
      CareerGapPromptRegistry.instance = new CareerGapPromptRegistry();
    }
    return CareerGapPromptRegistry.instance;
  }

  public getPrompt(
    version: string,
    resume: Resume,
    careerGoal: ICareerGoal,
    extractedResumeSkills: string[],
    roleTechSignals: string[]
  ): { prompt: string; version: string } {
    const builder = CAREER_GAP_PROMPTS.VERSIONS[version] || CAREER_GAP_PROMPTS.VERSIONS[CAREER_GAP_PROMPTS.CURRENT];
    const actualVersion = CAREER_GAP_PROMPTS.VERSIONS[version] ? version : CAREER_GAP_PROMPTS.CURRENT;
    return {
      prompt: builder(resume, careerGoal, extractedResumeSkills, roleTechSignals),
      version: actualVersion,
    };
  }
}

export const careerGapPromptRegistry = CareerGapPromptRegistry.getInstance();
export default careerGapPromptRegistry;
