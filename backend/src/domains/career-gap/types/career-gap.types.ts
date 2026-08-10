import mongoose from 'mongoose';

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

export interface ICareerGapResult {
  currentLevel: string;
  careerGoal: ICareerGoal;
  missingSkills: string[];
  missingTechnologies: string[];
  missingKnowledge: string[];
  missingProjects: string[];
  recommendedProjects: IRecommendedProject[];
  learningRoadmap: ILearningRoadmap;
}

export interface ICareerGapReportDocument extends mongoose.Document {
  resumeId: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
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
  createdAt: Date;
  updatedAt: Date;
}
