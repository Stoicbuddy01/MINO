// ═══════════════════════════════════════════════════════════════
// AI Career Copilot — Types & Data Models
// ═══════════════════════════════════════════════════════════════

export type CopilotIntent =
  | 'TARGET_COMPANY_STRATEGY'
  | 'ATS_IMPROVEMENT'
  | 'REJECTION_DIAGNOSIS'
  | 'LEARNING_PRIORITY'
  | 'JOB_SELECTION'
  | 'MOCK_INTERVIEW_PREP'
  | 'CAREER_HEALTH_CHECK'
  | 'GENERAL_CAREER_ADVICE';

export interface CopilotActionItem {
  id: string;
  title: string;
  category: 'RESUME' | 'LEARNING' | 'APPLICATION' | 'INTERVIEW' | 'STRATEGY';
  priority: 'HIGH' | 'MEDIUM' | 'LOW';
  estimatedMinutes: number;
  expectedBenefit: string;
  targetUrl?: string;
}

export interface CopilotReasoningResult {
  intent: CopilotIntent;
  currentSituation: string;
  empiricalEvidence: string[];
  technicalReasoning: string;
  recommendedActions: CopilotActionItem[];
  expectedOutcome: string;
}

export interface CareerHealthScore {
  overallScore: number; // 0-100
  breakdown: {
    resumeQuality: number;
    atsCompatibility: number;
    applicationVelocity: number;
    learningProgress: number;
    interviewReadiness: number;
    marketReadiness: number;
    matchQuality: number;
  };
  strengths: string[];
  weaknesses: string[];
}

export interface DailyBriefing {
  date: string;
  greeting: string;
  newMatchingJobsCount: number;
  activeApplicationsCount: number;
  upcomingInterviewCount: number;
  learningStreakDays: number;
  topPriorityTask: CopilotActionItem;
  dailyCareerTip: string;
}

export interface CareerGoal {
  id: string;
  targetRole: string;
  targetCompany: string;
  readinessPercentage: number;
  estimatedCompletionDate: string;
  remainingTasks: string[];
  status: 'IN_PROGRESS' | 'ACHIEVED';
}

export interface CopilotDashboardPayload {
  careerHealth: CareerHealthScore;
  dailyBriefing: DailyBriefing;
  activeGoals: CareerGoal[];
  proactiveRecommendations: CopilotActionItem[];
  timeline: Array<{ stage: string; title: string; status: 'COMPLETED' | 'IN_PROGRESS' | 'UPCOMING' }>;
}
