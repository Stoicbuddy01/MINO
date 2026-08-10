import api from './api';

export type ExperienceLevel = 'Intern' | 'Junior' | 'Mid' | 'Senior' | 'Staff';
export type QuestionStatus = 'NOT_STARTED' | 'IN_PROGRESS' | 'SOLVED' | 'REVISION_NEEDED';
export type SetMode = 'STANDARD' | 'TOPIC' | 'COMPANY';

export interface IDSAProblem {
  title: string;
  topic: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  sourceName: string;
  sourceUrl: string;
  tags?: string[];
}

export interface IDSARoadmapTopic {
  topic: string;
  priority: 'High' | 'Medium' | 'Low';
  order: number;
  rationale: string;
  easyCount: number;
  mediumCount: number;
  hardCount: number;
  estimatedDays: number;
}

export interface IDSARoadmap {
  topics: IDSARoadmapTopic[];
  problems?: IDSAProblem[]; // Deprecated in V3.1
}

export interface ITopicWeightPrediction {
  topic: string;
  weight: number;
  rationale: string;
}

export interface IStrengthArea {
  topic: string;
  reason: string;
}

export interface IIntelligenceMetrics {
  topicWeightage: ITopicWeightPrediction[];
  strongAreas: IStrengthArea[];
  weakAreas: IStrengthArea[];
  interviewReadinessEstimate: number;
  readinessExplanation: string;
}

export interface IQuestionConfidence {
  level: 'High' | 'Medium' | 'Low';
  reason: string;
}

export interface ISelectedQuestion {
  title: string;
  topic: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  sourceName: string;
  sourceUrl: string;
  tags: string[];
  confidence: IQuestionConfidence;
  status: QuestionStatus;
}

export interface IQuestionSet {
  setNumber: number;
  mode: SetMode;
  targetTopic?: string;
  generatedAt: string;
  questions: ISelectedQuestion[];
}

export interface IDSAReport {
  _id: string;
  userId: string;
  resumeId: string;
  targetCompany: string;
  targetRole: string;
  experienceLevel: ExperienceLevel;
  jobDescriptionHash: string;
  resumeHash: string;
  jobTitle: string;
  companyName: string;
  jobDescriptionSnapshot?: string;
  preparationTrack: 'TIER_1' | 'TIER_2' | 'SERVICE' | 'STARTUP' | 'GENERAL';
  readinessScore: number;
  recommendedTopics: string[];
  roadmap: IDSARoadmap;
  estimatedTotalDays: number;
  estimatedTotalWeeks: number;
  intelligenceMetrics?: IIntelligenceMetrics;
  questionSets?: IQuestionSet[];
  sourceInterviewPrepId?: string | null;
  sourceCareerGapId?: string | null;
  metadata: {
    provider: string;
    model: string;
    promptVersion: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface IUserQuestionHistory {
  _id: string;
  userId: string;
  questionTitle: string;
  topic: string;
  difficulty: string;
  company: string;
  role: string;
  status: QuestionStatus;
  servedInReportId: string;
  servedInSetNumber: number;
  servedAt: string;
}

export const dsaPrepApi = {
  generate: async (input: {
    resumeId: string;
    targetCompany: string;
    targetRole: string;
    experienceLevel: ExperienceLevel;
    jobDescription?: string;
    sourceInterviewPrepId?: string | null;
    sourceCareerGapId?: string | null;
    forceGenerate?: boolean;
  }): Promise<IDSAReport> => {
    const response = await api.post('/dsa/generate', input);
    return response.data?.data;
  },

  generateNextSet: async (reportId: string): Promise<IDSAReport> => {
    const response = await api.post(`/dsa/${reportId}/next-set`);
    return response.data?.data;
  },

  generateTopicPractice: async (input: {
    reportId: string;
    topic: string;
  }): Promise<IDSAReport> => {
    const response = await api.post('/dsa/topic-practice', input);
    return response.data?.data;
  },

  generateCompanyPractice: async (input: {
    reportId: string;
  }): Promise<IDSAReport> => {
    const response = await api.post('/dsa/company-practice', input);
    return response.data?.data;
  },

  updateQuestionStatus: async (
    reportId: string,
    questionTitle: string,
    status: QuestionStatus
  ): Promise<IDSAReport> => {
    const response = await api.patch(`/dsa/${reportId}/question-status`, {
      questionTitle,
      status
    });
    return response.data?.data;
  },

  getHistory: async (): Promise<IUserQuestionHistory[]> => {
    const response = await api.get('/dsa/history');
    return response.data?.data;
  },

  getReport: async (id: string): Promise<IDSAReport> => {
    const response = await api.get(`/dsa/${id}`);
    return response.data?.data;
  }
};

export default dsaPrepApi;
