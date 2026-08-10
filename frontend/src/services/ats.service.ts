import api from './api';
import type { AtsAnnotation } from '@/types';

export interface ISemanticMatch {
  jdSkill: string;
  resumeSkill: string;
  confidence: number;
}

export interface IScoreBreakdown {
  skillCoverage: number;
  experienceRelevance: number;
  projectRelevance: number;
  resumeCompleteness: number;
  qualityScore: number;
}

export interface IAtsReport {
  _id: string;
  resumeId: string;
  userId: string;
  resumeHash: string;
  jobDescription: string;
  jobDescriptionHash: string;
  atsScore: number;
  scoreBreakdown: IScoreBreakdown;
  exactMatches: string[];
  semanticMatches: ISemanticMatch[];
  missingSkills: string[];
  strengths: string[];
  weaknesses: string[];
  recommendations: string[];
  annotations: AtsAnnotation[];
  generatedAt: string;
  createdAt?: string;
  isStale: boolean;
}

export const atsService = {
  /**
   * Triggers a new ATS analysis or retrieves cached report.
   */
  async analyze(resumeId: string, jobDescription: string): Promise<IAtsReport> {
    const response = await api.post('/ats/analyze', { resumeId, jobDescription });
    return response.data?.data;
  },

  /**
   * Retrieves the latest stored ATS report for a resume.
   */
  async getLatestReport(resumeId: string): Promise<IAtsReport | null> {
    const response = await api.get(`/ats/report/${resumeId}`);
    return response.data?.data || null;
  }
};

export default atsService;
