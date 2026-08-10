export interface CandidateActionItem {
  id: string;
  type: 'APPLY_JOB' | 'TAILOR_RESUME' | 'COMPLETE_LEARNING' | 'TAKE_MOCK_OA' | 'PREPARE_INTERVIEW';
  title: string;
  description: string;
  priorityScore: number; // 0-100
  targetUrl: string;
  reason: string;
}

export interface DailyBriefingPayload {
  candidateId: string;
  aiGreeting: string;
  overallReadiness: number;
  targetRole: string;
  targetCompany: string;
  nextBestActions: CandidateActionItem[];
  todaysRevisionTopics: string[];
  recommendedOA: string;
  recommendedJobsCount: number;
  generatedAt: string;
}

export interface AIChatMessage {
  id: string;
  sender: 'USER' | 'COACH';
  text: string;
  timestamp: string;
  advisorType?: 'CAREER_STRATEGIST' | 'RESUME_ADVISOR' | 'LEARNING_MENTOR' | 'INTERVIEW_COACH' | 'OA_COACH';
}

export interface CareerInsight {
  id: string;
  category: 'READINESS' | 'ATS' | 'LEARNING' | 'APPLICATIONS';
  title: string;
  description: string;
  metricChange?: string;
  type: 'POSITIVE' | 'NEUTRAL' | 'WARNING';
}
