import { api } from './api';
import type { Resume } from '@/types';

export interface TailoringAnalysisResult {
  matchScore: number;
  matchingSkills: string[];
  missingSkills: string[];
  criticalGaps: string[];
}

export interface TailoringSuggestion {
  experienceId?: string;
  projectId?: string;
  bulletIndex?: number;
  original: string;
  suggested: string;
}

export interface TailoringGenerationResult {
  summarySuggestion?: string;
  experienceSuggestions: TailoringSuggestion[];
  projectSuggestions: TailoringSuggestion[];
}

export const tailoringService = {
  analyze: async (resumeId: string, jobDescription: string): Promise<TailoringAnalysisResult> => {
    const response = await api.post('/tailor/analyze', { resumeId, jobDescription });
    return response.data.data;
  },

  generate: async (resume: Resume, jobDescription: string): Promise<TailoringGenerationResult> => {
    const response = await api.post('/tailor/generate', { resumeId: resume._id, jobDescription });
    const report = response.data.data;

    // Map backend response fields to the frontend expected format
    const summarySuggestion = report.tailoredSummary || undefined;

    const experienceSuggestions: TailoringSuggestion[] = (report.experienceChanges || []).map((ec: any) => {
      const exp = (resume.experience || []).find(e => e._id === ec.experienceId);
      let bulletIndex = -1;
      if (exp) {
        bulletIndex = exp.bullets.findIndex(b => b._id === ec.bulletId);
      }
      return {
        experienceId: ec.experienceId,
        bulletIndex,
        original: ec.original,
        suggested: ec.suggested,
      };
    }).filter((s: any) => s.bulletIndex !== -1);

    const projectSuggestions: TailoringSuggestion[] = (report.projectChanges || []).map((pc: any) => {
      return {
        projectId: pc.projectId,
        bulletIndex: -1, // -1 indicating it is a project description change
        original: pc.original,
        suggested: pc.suggested,
      };
    });

    return {
      summarySuggestion,
      experienceSuggestions,
      projectSuggestions,
    };
  }
};
