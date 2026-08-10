export type AssessmentType = 'CODING' | 'MCQ' | 'SQL' | 'DEBUGGING' | 'MIXED';

export interface QuestionItem {
  id: string;
  type: AssessmentType;
  title: string;
  description: string;
  difficulty: 'EASY' | 'MEDIUM' | 'HARD';
  topic: string;
  options?: string[]; // For MCQ
  correctAnswer?: string; // For MCQ
  initialCode?: string; // For Coding
  sampleTestCases?: Array<{ input: string; expectedOutput: string }>;
}

export interface AssessmentBlueprint {
  id: string;
  companyName: string;
  roleTitle: string;
  title: string;
  durationMinutes: number;
  totalQuestions: number;
  difficulty: 'EASY' | 'MEDIUM' | 'HARD';
  questions: QuestionItem[];
}

export interface AssessmentSession {
  sessionId: string;
  candidateId: string;
  blueprintId: string;
  companyName: string;
  title: string;
  startedAt: string;
  expiresAt: string;
  status: 'IN_PROGRESS' | 'COMPLETED' | 'EXPIRED';
  questions: QuestionItem[];
}

export interface AssessmentEvaluationResult {
  sessionId: string;
  candidateId: string;
  blueprintId: string;
  companyName: string;
  scorePercentage: number;
  passed: boolean;
  topicBreakdown: Record<string, number>;
  weakTopics: string[];
  strongTopics: string[];
  readinessBoost: number;
  submittedAt: string;
}
