// ═══════════════════════════════════════════════════════════════
// Interview Intelligence Platform — Types & Data Models
// ═══════════════════════════════════════════════════════════════

export type QuestionCategory =
  | 'BEHAVIORAL'
  | 'TECHNICAL'
  | 'CODING'
  | 'SYSTEM_DESIGN'
  | 'DATABASE'
  | 'OOP'
  | 'OS'
  | 'NETWORKING'
  | 'HR'
  | 'PROJECT_DISCUSSION';

export interface ProjectQuestionContext {
  projectTitle: string;
  architectureTopic: string;
  databaseTopic?: string;
  scalingChallenge?: string;
  tradeoffQuestion: string;
}

export interface GroundedQuestion {
  id: string;
  category: QuestionCategory;
  questionText: string;
  contextRationale: string;
  targetSkill?: string;
  projectContext?: ProjectQuestionContext;
  suggestedAnswerKeyPoints: string[];
  difficulty: 'EASY' | 'MEDIUM' | 'HARD';
}

export interface InterviewProfile {
  applicationId: string;
  candidateId: string;
  companyName: string;
  roleTitle: string;
  requiredSkills: string[];
  techStack: string[];
  candidateProjects: Array<{ title: string; description: string; techUsed: string[] }>;
  atsScore: number;
  matchScore: number;
  learningProgressSummary: string;
  applicationState: string;
  interviewDate?: string;
}

export interface DailyPrepTask {
  dayNumber: number;
  title: string;
  focusArea: string;
  tasks: string[];
  estimatedMinutes: number;
  completed: boolean;
}

export interface InterviewPlan {
  applicationId: string;
  roleTitle: string;
  companyName: string;
  dailyPlan: DailyPrepTask[];
  topicsToRevise: string[];
  weakAreas: string[];
  strongAreas: string[];
  estimatedTotalHours: number;
}

export interface AnswerEvaluationResult {
  overallScore: number; // 0-100
  correctnessScore: number;
  depthScore: number;
  communicationScore: number;
  confidenceScore: number;
  technicalAccuracyScore: number;
  structureScore: number;
  clarityScore: number;
  feedbackSummary: string;
  strengths: string[];
  improvementTips: string[];
  followUpQuestion?: string;
}

export interface CompanyInterviewInsights {
  companyName: string;
  overview: string;
  techStack: string[];
  typicalInterviewFocus: string[];
  hiringStages: string[];
  roleExpectations: string[];
}

export interface InterviewAnalyticsDashboard {
  candidateId: string;
  mockInterviewsCompleted: number;
  averageInterviewScore: number;
  weakestTopics: Array<{ topic: string; score: number }>;
  strongestTopics: Array<{ topic: string; score: number }>;
  totalPrepHours: number;
  confidenceImprovementPercentage: number;
  recentSessions: Array<{ id: string; roleTitle: string; companyName: string; score: number; date: string }>;
}
