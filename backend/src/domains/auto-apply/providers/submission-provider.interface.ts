export interface SubmissionRequest {
  candidateId: string;
  jobId: string;
  companyName: string;
  jobTitle: string;
  candidateName?: string;
  candidateEmail?: string;
  applyUrl?: string;
  tailoredResumeUrl?: string;
  coverLetterText?: string;
}


export interface SubmissionResult {
  success: boolean;
  submissionId: string;
  providerName: string;
  timestamp: string;
  confirmationReference?: string;
  error?: string;
}

export interface IApplicationSubmissionProvider {
  providerName: string;
  supportsJob(companyName: string, jobUrl?: string): boolean;
  submitApplication(request: SubmissionRequest): Promise<SubmissionResult>;
}
