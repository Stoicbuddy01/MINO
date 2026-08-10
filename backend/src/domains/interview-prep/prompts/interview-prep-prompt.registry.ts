import type { Resume } from '@shared-types/resume';
import { buildInterviewPrepPrompt } from './interview-prep.prompt';

export type PromptBuilderFn = (resume: Resume, jobDescription: string, alignment: 'HIGH_ALIGNMENT' | 'MEDIUM_ALIGNMENT' | 'LOW_ALIGNMENT') => string;

export const INTERVIEW_PREP_PROMPTS = {
  CURRENT: '1.0.0',
  VERSIONS: {
    '1.0.0': buildInterviewPrepPrompt,
  } as Record<string, PromptBuilderFn>,
};

export class InterviewPrepPromptRegistry {
  private static instance: InterviewPrepPromptRegistry;

  public static readonly CURRENT_VERSION = INTERVIEW_PREP_PROMPTS.CURRENT;

  private constructor() {}

  public static getInstance(): InterviewPrepPromptRegistry {
    if (!InterviewPrepPromptRegistry.instance) {
      InterviewPrepPromptRegistry.instance = new InterviewPrepPromptRegistry();
    }
    return InterviewPrepPromptRegistry.instance;
  }

  public getPrompt(
    version: string,
    resume: Resume,
    jobDescription: string,
    alignment: 'HIGH_ALIGNMENT' | 'MEDIUM_ALIGNMENT' | 'LOW_ALIGNMENT'
  ): { prompt: string; version: string } {
    const builder = INTERVIEW_PREP_PROMPTS.VERSIONS[version] || INTERVIEW_PREP_PROMPTS.VERSIONS[INTERVIEW_PREP_PROMPTS.CURRENT];
    const actualVersion = INTERVIEW_PREP_PROMPTS.VERSIONS[version] ? version : INTERVIEW_PREP_PROMPTS.CURRENT;
    return {
      prompt: builder(resume, jobDescription, alignment),
      version: actualVersion,
    };
  }
}

export const interviewPrepPromptRegistry = InterviewPrepPromptRegistry.getInstance();
export default interviewPrepPromptRegistry;
