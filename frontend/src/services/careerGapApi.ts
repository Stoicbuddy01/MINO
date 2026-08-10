import api from './api';

export interface ICareerGoal {
  targetRole: string;
  targetCompany?: string;
  timelineMonths?: number;
}

export interface IRoadmapPhase {
  phaseName: string;
  tasks: string[];
}

export interface ILearningRoadmap {
  phases: IRoadmapPhase[];
}

export interface IRecommendedProject {
  title: string;
  description: string;
  technologies: string[];
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
}

export interface IAnalysisMetadata {
  promptVersion: string;
  provider: string;
  model: string;
}

export interface ICareerGapReport {
  _id: string;
  resumeId: string;
  userId: string;
  resumeHash: string;
  careerGoalHash: string;
  currentLevel: string;
  careerGoal: ICareerGoal;
  missingSkills: string[];
  missingTechnologies: string[];
  missingKnowledge: string[];
  missingProjects: string[];
  recommendedProjects: IRecommendedProject[];
  learningRoadmap: ILearningRoadmap;
  analysisMetadata: IAnalysisMetadata;
  createdAt: string;
  updatedAt: string;
}

export const careerGapApi = {
  generate: async (resumeId: string, careerGoal: ICareerGoal): Promise<ICareerGapReport> => {
    const response = await api.post('/career-gap/generate', { resumeId, careerGoal });
    return response.data?.data;
  },

  getReport: async (id: string): Promise<ICareerGapReport> => {
    const response = await api.get(`/career-gap/${id}`);
    return response.data?.data;
  }
};

export default careerGapApi;
