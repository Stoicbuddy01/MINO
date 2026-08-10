export interface CandidateContextReadiness {
  overall: number;
  roleReadiness: number;
  companyReadiness: number;
  skillsScore: number;
  dsaScore: number;
  resumeScore: number;
  interviewScore: number;
}

export interface CandidateContextLearning {
  topPriorityTopics: string[];
  spacedRevisionDueToday: string[];
  dailyTaskCount: number;
}

export interface CandidateContextJobs {
  matchedJobCount: number;
  topMatches: Array<{
    jobId: string;
    title: string;
    company: string;
    matchScore: number;
    salaryRange: string;
  }>;
}

export interface CandidateContextOA {
  recommendedMockOA: string;
  nextAssessmentDate?: string;
  targetCompanyFormat: string;
}

export interface CandidateContextInterview {
  nextInterviewRole: string;
  recommendedScenarios: string[];
}

export interface CandidateContextAI {
  coachGreeting: string;
  focusAreas: string[];
  suggestedPrompts: string[];
}

export interface CandidateContext {
  candidateId: string;
  version: number;
  lastCalculatedAt: string;
  persona: 'STUDENT' | 'FRESHER' | 'EXPERIENCED_PROFESSIONAL' | 'CAREER_SWITCHER' | 'RETURNING_PROFESSIONAL';
  targetRole: {
    roleId: string;
    roleName: string;
  };
  targetCompany: {
    companyId: string;
    companyName: string;
    category: 'FAANG' | 'PRODUCT' | 'STARTUP' | 'SERVICE' | 'GOVERNMENT';
  };
  priorityCompanies: string[];
  timelineDays: number;
  salaryExpectations: {
    currency: string;
    minimum: number;
    preferred: number;
    dream: number;
  };
  readiness: CandidateContextReadiness;
  learningContext: CandidateContextLearning;
  jobsContext: CandidateContextJobs;
  oaContext: CandidateContextOA;
  interviewContext: CandidateContextInterview;
  aiContext: CandidateContextAI;
}

export interface DynamicDashboardWidgetPayload {
  candidateId: string;
  lastUpdated: string;
  overallReadiness: number;
  roleReadinessScore: number;
  companyReadinessScore: number;
  targetRoleName: string;
  targetCompanyName: string;
  todayTasks: string[];
  spacedRevisionDue: string[];
  recommendedOA: string;
  aiGreeting: string;
  recommendedJobs: Array<{ id: string; title: string; company: string; matchScore: number }>;
}
