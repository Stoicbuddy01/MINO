export type RecruiterRole = 'ADMIN' | 'RECRUITER' | 'HIRING_MANAGER' | 'INTERVIEWER';

export interface OrganizationAggregate {
  id: string;
  name: string;
  domain: string;
  logoUrl?: string;
  recruiters: Array<{ userId: string; role: RecruiterRole; email: string }>;
}

export interface RecruiterJobPost {
  id: string;
  organizationId: string;
  title: string;
  department: string;
  location: string;
  employmentType: 'FULL_TIME' | 'PART_TIME' | 'CONTRACT' | 'INTERNSHIP';
  salaryRange: string;
  requiredSkills: string[];
  status: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';
  applicantCount: number;
  createdAt: string;
}

export type CandidatePipelineStage =
  | 'APPLIED'
  | 'SHORTLISTED'
  | 'OA_ASSIGNED'
  | 'INTERVIEW_SCHEDULED'
  | 'OFFER_RELEASED'
  | 'REJECTED'
  | 'HIRED';

export interface PipelineCandidateCard {
  applicationId: string;
  candidateId: string;
  candidateName: string;
  email: string;
  matchScore: number;
  atsScore: number;
  currentStage: CandidatePipelineStage;
  resumeUrl?: string;
  appliedAt: string;
}

export interface AICandidateSummary {
  candidateId: string;
  candidateName: string;
  overallMatchScore: number;
  keyStrengths: string[];
  skillGaps: string[];
  aiRecommendation: 'STRONG_HIRE' | 'CONSIDER' | 'WEAK_MATCH';
  suggestedInterviewQuestions: string[];
  summaryText: string;
}
