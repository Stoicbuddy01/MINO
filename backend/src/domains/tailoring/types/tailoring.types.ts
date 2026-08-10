import mongoose from 'mongoose';

export type TailoringReportStatus = 'generated' | 'partially_applied' | 'fully_applied';

export interface ITailoringScore {
  beforeScore: number;
  afterScore: number;
  improvement: number;
}

export interface IChangeItem {
  id: string; // "summary" | "experience:<expId>:<bulletId>" | "project:<projId>:description"
  type: 'summary' | 'experience' | 'project';
  original: string;
  suggested: string;
  reason: string;
  confidence: number;
  warning?: string;
}

export interface IExperienceChange {
  experienceId: string;
  bulletId: string;
  original: string;
  suggested: string;
  reason: string;
  confidence: number;
  warning?: string;
}

export interface IProjectChange {
  projectId: string;
  original: string;
  suggested: string;
  reason: string;
  confidence: number;
  warning?: string;
}

export interface ITailoringResult {
  tailoredSummary: string;
  experienceChanges: IExperienceChange[];
  projectChanges: IProjectChange[];
  tailoringScore: ITailoringScore;
  changes: IChangeItem[];
  confidence: number;
}

export interface ITailoringReportDocument extends mongoose.Document {
  resumeId: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  resumeHash: string;
  jobDescription: string;
  jobDescriptionHash: string;
  tailoredSummary: string;
  experienceChanges: IExperienceChange[];
  projectChanges: IProjectChange[];
  tailoringScore: ITailoringScore;
  changes: IChangeItem[];
  appliedChangeIds: string[];
  status: TailoringReportStatus;
  promptVersion: string;
  analysisProvider: string;
  analysisModel: string;
  confidence: number;
  createdAt: Date;
  updatedAt: Date;
}
