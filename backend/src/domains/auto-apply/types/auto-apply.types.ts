export type ApprovalMode = 'MANUAL' | 'SEMI_AUTOMATIC' | 'FULLY_AUTOMATIC';

export type AutoApplyWorkflowState =
  | 'IDLE'
  | 'FETCHING_JOBS'
  | 'FILTERING'
  | 'TAILORING_RESUME'
  | 'GENERATING_COVER_LETTER'
  | 'WAITING_APPROVAL'
  | 'SUBMITTING'
  | 'REGISTERING_APPLICATION'
  | 'COMPLETED'
  | 'FAILED'
  | 'SKIPPED';

export type FailureClass = 'PERMANENT' | 'TEMPORARY' | 'RATE_LIMITED';

export interface AutoApplyQueueItem {
  id: string;
  candidateId: string;
  jobId: string;
  companyName: string;
  jobTitle: string;
  salaryRange: string;
  matchScore: number;
  atsPredictionScore: number;
  reason: string;
  eligibilityReasonCodes: string[];
  coverLetterPreview?: string;
  status: 'PENDING_APPROVAL' | 'APPROVED' | 'REJECTED' | 'SUBMITTED' | 'FAILED';
  createdAt: string;
  expiresAt: string;
}

export interface EligibilityResult {
  jobId: string;
  candidateId: string;
  eligible: boolean;
  score: number; // 0–100
  reasonCodes: string[];
  approvalMode: ApprovalMode;
}

export interface SubmissionEvent {
  id: string;
  candidateId: string;
  jobId: string;
  companyName: string;
  jobTitle: string;
  providerName: string;
  submissionId?: string;
  confirmationReference?: string;
  status: 'SUBMITTED' | 'FAILED' | 'RETRYING' | 'DLQ';
  failureClass?: FailureClass;
  errorMessage?: string;
  retryCount: number;
  timestamp: string;
}

export interface RetryEntry {
  submissionEventId: string;
  candidateId: string;
  jobId: string;
  companyName: string;
  jobTitle: string;
  failureClass: FailureClass;
  retryCount: number;
  nextRetryAt: string;
  maxRetries: number;
  isDead: boolean;
}

export interface CoverLetterPayload {
  jobId: string;
  companyName: string;
  roleTitle: string;
  candidateId: string;
  text: string;
  version: number;
  generatedAt: string;
}

export interface AutoApplyRunResult {
  runId: string;
  candidateId: string;
  totalEvaluated: number;
  totalEligible: number;
  autoSubmitted: number;
  queuedForApproval: number;
  skipped: number;
  timestamp: string;
}

export interface AutoApplyStats {
  submittedToday: number;
  submittedThisWeek: number;
  pendingApprovalCount: number;
  failedCount: number;
  retryQueueSize: number;
  totalSubmittedAllTime: number;
  successRatePercentage: number;
}
