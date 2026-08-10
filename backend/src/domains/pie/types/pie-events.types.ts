import type { PieSignalInput } from './pie.types';

export type PieEventType =
  | 'ResumeUploaded'
  | 'ResumeUpdated'
  | 'ResumeDeleted'
  | 'ResumeTailored'
  | 'CareerGapUpdated'
  | 'DSAProgressUpdated'
  | 'InterviewCompleted'
  | 'SkillAdded'
  | 'SkillRemoved'
  | 'ProjectAdded'
  | 'ProjectUpdated'
  | 'ATSAnalyzed'
  | 'OAAttemptCompleted'
  | 'MilestoneUnlocked'
  | 'PIERecalculated'
  | 'PIEInvalidated';




export interface PieEvent {
  type: PieEventType;
  candidateId: string;
  sourceModule: string;
  timestamp: string;
  payload: Record<string, unknown>;
  signal?: PieSignalInput;
}