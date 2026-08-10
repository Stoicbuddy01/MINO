import api from './api';

export interface IQuestion {
  id: string;
  question: string;
  targetTopic: string;
  sourceInfo: {
    type: 'resume' | 'jd' | 'standard';
    referenceName: string;
    referenceUrl?: string;
  };
}

export interface IInterviewPrepReport {
  _id: string;
  userId: string;
  resumeId: string;
  jobDescription: string;
  jobDescriptionHash: string;
  resumeHash: string;
  technicalQuestions: IQuestion[];
  resumeQuestions: IQuestion[];
  behavioralQuestions: IQuestion[];
  transitionQuestions: IQuestion[];
  alignment: 'HIGH_ALIGNMENT' | 'MEDIUM_ALIGNMENT' | 'LOW_ALIGNMENT';
  confidence: number;
  reason: string;
  roleMismatch: boolean;
  message?: string | null;
  questionsGenerated: boolean;
  generationMode: 'NORMAL' | 'TRANSITION';
  analysisProvider: string;
  analysisModel: string;
  promptVersion: string;
  createdAt: string;
  updatedAt: string;
}

export const interviewPrepApi = {
  generate: async (resumeId: string, jobDescription: string, forceGenerate?: boolean): Promise<IInterviewPrepReport> => {
    const response = await api.post('/interview-prep/generate', { resumeId, jobDescription, forceGenerate });
    return response.data?.data;
  },

  getReport: async (id: string): Promise<IInterviewPrepReport> => {
    const response = await api.get(`/interview-prep/${id}`);
    return response.data?.data;
  }
};

export default interviewPrepApi;
