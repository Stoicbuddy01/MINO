// ═══════════════════════════════════════════════════════════════
// AI Learning & Career Development Platform — Types & Data Models
// ═══════════════════════════════════════════════════════════════

export type SkillStatus = 'NOT_STARTED' | 'IN_PROGRESS' | 'COMPLETED' | 'MASTERED';
export type ResourceType = 'DOCUMENTATION' | 'ARTICLE' | 'VIDEO' | 'PRACTICE' | 'CERTIFICATION';

export interface CuratedResource {
  id: string;
  title: string;
  url: string;
  type: ResourceType;
  provider: string; // e.g. "Official Docs", "FreeCodeCamp", "LeetCode", "YouTube"
  estimatedMinutes: number;
  difficulty: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';
}

export interface SkillGapItem {
  skillName: string;
  category: string;
  frequencyInMatches: number;
  unlockedJobsCount: number;
  unlockedJobsPercentage: number;
  priorityScore: number;
}

export interface RoadmapWeekModule {
  weekNumber: number;
  title: string;
  targetSkill: string;
  description: string;
  estimatedHours: number;
  status: SkillStatus;
  resources: CuratedResource[];
  unlockedJobsCount: number;
  unlockedJobsPercentage: number;
}

export interface LearningRoadmap {
  id: string;
  candidateId: string;
  targetRole: string;
  weeks: RoadmapWeekModule[];
  totalWeeks: number;
  completedWeeks: number;
  currentWeekIndex: number;
  estimatedTotalHours: number;
  lastUpdated: string;
}

export interface SkillMarketDemand {
  skillName: string;
  totalJobsRequiring: number;
  demandTrend: 'UPTREND' | 'STABLE' | 'HIGH_DEMAND';
  topCompaniesHiring: Array<{ companyName: string; count: number; logoUrl?: string }>;
  topHiringLocations: Array<{ location: string; count: number }>;
  averageSalaryForSkill: string;
}

export interface LearningProgress {
  candidateId: string;
  completedSkills: string[];
  inProgressSkills: string[];
  learningStreakDays: number;
  totalHoursStudied: number;
  matchScoreImprovement: number; // e.g. +14% match score increase
  completedMilestones: string[];
  lastStudyDate: string;
}

export interface LearningDashboardPayload {
  roadmap: LearningRoadmap;
  progress: LearningProgress;
  skillGapProfile: SkillGapItem[];
  trendingSkills: SkillMarketDemand[];
  aiCoachGuidance: string[];
}
