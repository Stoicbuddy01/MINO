export type ApplicationState =
  | 'DISCOVERED'
  | 'SAVED'
  | 'INTERESTED'
  | 'RESUME_TAILORED'
  | 'COVER_LETTER_GENERATED'
  | 'READY_TO_APPLY'
  | 'APPLIED'
  | 'OA_SCHEDULED'
  | 'OA_COMPLETED'
  | 'ONLINE_ASSESSMENT'
  | 'INTERVIEW_SCHEDULED'
  | 'INTERVIEW_ROUND_1'
  | 'INTERVIEW_ROUND_2'
  | 'INTERVIEW_COMPLETED'
  | 'HR_INTERVIEW'
  | 'OFFER_RECEIVED'
  | 'OFFER_ACCEPTED'
  | 'OFFER_DECLINED'
  | 'NEGOTIATION'
  | 'ACCEPTED'
  | 'REJECTED'
  | 'WITHDRAWN'
  | 'JOINED'
  | 'ARCHIVED';

export interface ApplicationTimelineItem {
  id: string;
  state: ApplicationState;
  title: string;
  description: string;
  timestamp: string;
  actor: 'CANDIDATE' | 'AUTO_APPLY' | 'SYSTEM' | 'RECRUITER';
}

export interface ApplicationNoteItem {
  id: string;
  author: 'CANDIDATE' | 'RECRUITER';
  content: string;
  createdAt: string;
}

export interface ApplicationTaskItem {
  id: string;
  title: string;
  dueDate?: string;
  completed: boolean;
  priority: 'HIGH' | 'MEDIUM' | 'LOW';
  createdAt: string;
}

export interface ApplicationAggregate {
  id: string;
  candidateId: string;
  jobId: string;
  companyName: string;
  jobTitle: string;
  companyLogo?: string;
  location?: string;
  isRemote?: boolean;
  salaryRange?: string;
  currentState: ApplicationState;
  timeline: ApplicationTimelineItem[];
  notes?: ApplicationNoteItem[];
  tasks?: ApplicationTaskItem[];
  matchScore?: number;
  atsScore?: number;
  resumeVersionId?: string;
  coverLetterId?: string;
  appliedAt?: string;
  oaDeadline?: string;
  interviewDate?: string;
  offerExpiryDate?: string;
  recruiterNotes?: string;
  createdAt: string;
  updatedAt: string;
}
