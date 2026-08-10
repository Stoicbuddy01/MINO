import mongoose, { Document } from 'mongoose';

export interface IQuestion {
  id: string;
  question: string;
  targetTopic: string;
  sourceInfo: {
    type: 'resume' | 'jd' | 'standard';
    referenceName: string;
    referenceUrl?: string | null;
  };
}

export interface IInterviewPrepReport {
  userId: string | mongoose.Types.ObjectId;
  resumeId: string | mongoose.Types.ObjectId;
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
  createdAt: Date;
  updatedAt: Date;
}

export interface IInterviewPrepReportDocument extends IInterviewPrepReport, Document {}
