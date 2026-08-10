import type { JobV2 } from './jobs-v2.types';
import type { IndexedJob } from './indexed-job.types';

// ═══════════════════════════════════════════════════════════════
// AI Job Matching & Career Intelligence Engine — Types
// ═══════════════════════════════════════════════════════════════

export interface MatchBreakdown {
  /** Overall composite match score (0-100) */
  overallMatch: number;
  /** Match percentage for mandatory/required skills (0-100) */
  requiredSkillsMatch: number;
  /** Match percentage for preferred/nice-to-have skills (0-100) */
  preferredSkillsMatch: number;
  /** Score based on candidate experience vs required experience (0-100) */
  experienceMatch: number;
  /** Score based on education degree alignment (0-100) */
  educationMatch: number;
  /** Score based on candidate location / remote preference (0-100) */
  locationMatch: number;
  /** ATS compatibility score evaluated by ATS V2 (0-100) */
  atsCompatibility: number;
  /** Score based on candidate salary expectations vs job salary range (0-100) */
  salaryMatch: number;
}

export type ReadinessLevel =
  | 'READY_TO_APPLY'
  | 'NEEDS_RESUME_IMPROVEMENT'
  | 'NEEDS_SKILL_IMPROVEMENT'
  | 'STRETCH_OPPORTUNITY'
  | 'NOT_RECOMMENDED';

export interface SkillCategoryAnalysis {
  /** Skills candidate possesses that match job requirements */
  matchedSkills: string[];
  /** Mandatory skills required by job that candidate is missing */
  missingSkills: string[];
  /** Skills where candidate level significantly exceeds requirements */
  strongSkills: string[];
  /** Skills where candidate level is introductory or partially matching */
  weakSkills: string[];
  /** High-value skills that would give candidate the highest match boost */
  suggestedSkills: Array<{
    skillName: string;
    category: string;
    matchImpactScore: number; // e.g. +12% match boost
  }>;
}

export interface LearningRecommendation {
  skillName: string;
  category: string;
  /** Number of jobs in Global Job Repository unlocked by acquiring this skill */
  unlockedJobsCount: number;
  /** Percentage increase in matching jobs */
  unlockedJobsPercentage: number;
  /** Estimated preparation / learning hours */
  estimatedHoursToMaster: number;
  recommendedLearningTopics: string[];
}

export interface SimilarJobsRecommendation {
  /** Roles with similar title & skill requirements */
  similarRoleMatches: JobV2[];
  /** Roles with higher estimated salary ranges */
  higherPayingAlternatives: JobV2[];
  /** Remote/work-from-home alternatives for same role */
  remoteAlternatives: JobV2[];
  /** Roles located in nearby cities or same region */
  nearbyLocationMatches: JobV2[];
  /** Other top companies hiring for this exact role title */
  otherCompaniesHiring: Array<{ companyName: string; openCount: number; logoUrl?: string }>;
}

export interface ATSAnalysisResult {
  atsScore: number; // 0 - 100
  keywordCoveragePercentage: number; // 0 - 100
  matchedKeywords: string[];
  missingKeywords: string[];
  formattingIssues: string[];
  optimizationTips: string[];
  tailoringSuggestions: string[];
}

export interface FullCareerIntelligenceReport {
  jobId: string;
  candidateId: string;
  matchScore: number;
  breakdown: MatchBreakdown;
  skillAnalysis: SkillCategoryAnalysis;
  readiness: {
    level: ReadinessLevel;
    title: string;
    rationale: string;
    actionableSteps: string[];
  };
  atsAnalysis: ATSAnalysisResult;
  aiInsights: {
    overallSummary: string;
    strengthsSummary: string;
    gapsSummary: string;
    careerTrajectoryNote: string;
  };
  learningRecommendations: LearningRecommendation[];
  similarJobs: SimilarJobsRecommendation;
  generatedAt: string;
}

export interface CandidateCareerDashboardStats {
  candidateId: string;
  averageMatchScore: number;
  totalJobsAnalyzed: number;
  topMatchingJobs: JobV2[];
  mostMissingSkills: Array<{ skillName: string; frequency: number }>;
  mostCommonTechnologies: Array<{ techName: string; frequency: number }>;
  readinessDistribution: Record<ReadinessLevel, number>;
  atsPredictionAccuracy: number;
  recommendationUsageCount: number;
  lastUpdated: string;
}
