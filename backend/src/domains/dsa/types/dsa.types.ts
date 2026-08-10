import mongoose, { Document } from 'mongoose';

// ─── Experience Levels ─────────────────────────────────────────────────────────

export type ExperienceLevel = 'Intern' | 'Junior' | 'Mid' | 'Senior' | 'Staff';

// ─── Question Status ───────────────────────────────────────────────────────────

export type QuestionStatus = 'NOT_STARTED' | 'IN_PROGRESS' | 'SOLVED' | 'REVISION_NEEDED';

// ─── Set Generation Mode ───────────────────────────────────────────────────────

export type SetMode = 'STANDARD' | 'TOPIC' | 'COMPANY';

// ─── Preparation Track ─────────────────────────────────────────────────────────

export type PreparationTrack = 'TIER_1' | 'TIER_2' | 'SERVICE' | 'STARTUP' | 'GENERAL';

// ─── Generation Input ──────────────────────────────────────────────────────────

export interface IDSAGenerateInput {
  resumeId: string;
  targetCompany: string;
  targetRole: string;
  experienceLevel: ExperienceLevel;
  jobDescription?: string;
}

// ─── DSA Problem (Verified Library) ────────────────────────────────────────────

export interface IDSAProblem {
  title: string;
  topic: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  sourceName: 'LeetCode' | 'NeetCode' | 'GeeksforGeeks';
  sourceUrl: string;
  tags?: string[];
  companies?: string[];
  roles?: string[];
  frequency?: number;
  lastReportedYear?: number;
}

// ─── Roadmap Topic (V1 — Preserved) ───────────────────────────────────────────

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

// ─── Roadmap (V1 — Preserved) ──────────────────────────────────────────────────

export interface IDSARoadmap {
  topics: IDSARoadmapTopic[];
  problems?: IDSAProblem[];
}

// ─── Intelligence Metrics ──────────────────────────────────────────────────────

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

// ─── Question Confidence ───────────────────────────────────────────────────────

export type ConfidenceLevel = 'High' | 'Medium' | 'Low';

export interface IQuestionConfidence {
  level: ConfidenceLevel;
  reason: string;
}

// ─── Selected Question (within a set) ──────────────────────────────────────────

export interface ISelectedQuestion {
  title: string;
  topic: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  sourceName: string;
  sourceUrl: string;
  tags: string[];
  confidence: IQuestionConfidence;
  status?: QuestionStatus;
}

// ─── Question Set ──────────────────────────────────────────────────────────────

export interface IQuestionSet {
  setNumber: number;
  mode: SetMode;
  targetTopic?: string;
  generatedAt: Date;
  questions: ISelectedQuestion[];
}

// ─── Company Profile ───────────────────────────────────────────────────────────

export interface ICompanyProfile {
  companyName: string;
  tier: PreparationTrack;
  topicWeights: Record<string, number>;
  difficultyDistribution: { easy: number; medium: number; hard: number };
  similarCompanies: string[];
  interviewRounds: string[];
  rolePreferences: Record<string, string[]>;
}

// ─── Company Role Profile ──────────────────────────────────────────────────────

export interface ICompanyRoleProfile {
  companyName: string;
  roleName: string;
  topicWeights: Record<string, number>;
  difficultyBias: { easy: number; medium: number; hard: number };
  frequentlyTestedConcepts: string[];
  interviewRoundPreferences: string[];
}

// ─── User Question History ─────────────────────────────────────────────────────

export interface IUserQuestionHistory {
  userId: string | mongoose.Types.ObjectId;
  questionTitle: string;
  topic: string;
  difficulty: string;
  company: string;
  role: string;
  status: QuestionStatus;
  servedInReportId: string | mongoose.Types.ObjectId;
  servedInSetNumber: number;
  servedAt: Date;
}

// ─── DSA Report (V3.1 Hybrid) ──────────────────────────────────────────────────

export interface IDSAReport {
  userId: string | mongoose.Types.ObjectId;
  resumeId: string | mongoose.Types.ObjectId;
  // V3.1 inputs
  targetCompany: string;
  targetRole: string;
  experienceLevel: ExperienceLevel;
  // Hashing for caching
  jobDescriptionHash: string;
  resumeHash: string;
  jobTitle: string;
  companyName: string;
  jobDescriptionSnapshot?: string;
  // Roadmap Engine (V1 — preserved)
  preparationTrack: PreparationTrack;
  readinessScore: number;
  recommendedTopics: string[];
  roadmap: IDSARoadmap;
  estimatedTotalDays: number;
  estimatedTotalWeeks: number;
  // Intelligence Engine (V3.1 — new)
  intelligenceMetrics: IIntelligenceMetrics;
  questionSets: IQuestionSet[];
  // Cross-linking
  sourceInterviewPrepId?: string | mongoose.Types.ObjectId | null;
  sourceCareerGapId?: string | mongoose.Types.ObjectId | null;
  // AI metadata
  metadata: {
    provider: string;
    model: string;
    promptVersion: string;
  };
  createdAt?: Date;
  updatedAt?: Date;
}

export interface IDSAReportDocument extends IDSAReport, Document {}

// ─── Mongoose Document Interfaces ──────────────────────────────────────────────

export interface IDSAProblemDocument extends IDSAProblem, Document {}
export interface ICompanyProfileDocument extends ICompanyProfile, Document {}
export interface ICompanyRoleProfileDocument extends ICompanyRoleProfile, Document {}
export interface IUserQuestionHistoryDocument extends IUserQuestionHistory, Document {}
