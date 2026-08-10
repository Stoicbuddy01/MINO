export interface SkillMatchItem {
  skillName: string;
  candidateLevel: number;
  requiredLevel: number;
  status: 'MATCHED' | 'GAP' | 'STRONG';
}

export interface GapAnalysisResult {
  jobId: string;
  overallMatchPercentage: number;
  atsPredictionScore: number;
  matchingSkills: SkillMatchItem[];
  missingSkills: SkillMatchItem[];
  recommendedLearningTopics: string[];
  recommendedOAFormat: string;
  estimatedPreparationDays: number;
  aiRecommendation: 'APPLY_NOW' | 'TAILOR_RESUME' | 'COMPLETE_LEARNING_FIRST';
}

export interface JobV2 {
  id: string;
  companyName: string;
  companyCategory?: 'FAANG' | 'PRODUCT' | 'STARTUP' | 'SERVICE' | 'GOVERNMENT';
  logoUrl?: string;
  companyLogo?: string;
  roleTitle: string;
  location: string;
  workMode?: 'REMOTE' | 'HYBRID' | 'ONSITE';
  isRemote?: boolean;
  employmentType?: string;
  salaryRange: string;
  experienceRequiredYears?: number;
  experienceLevel?: string;
  postedDate?: string;
  postedAt?: string;
  applicationDeadline?: string;
  description: string;
  responsibilities?: string[];
  requiredSkills: string[];
  preferredSkills?: string[];
  techStack?: string[];
  applyUrl?: string;
  sourceProvider?: string;
  lastVerifiedAt?: string;

  oaPattern?: {
    format: string;
    durationMinutes: number;
    questionTypes: string[];
  };
  interviewPattern?: {
    rounds: string[];
    expectedQuestions: string[];
  };
  matchScore?: number;
  atsPredictionScore?: number;
  missingSkills?: string[];
  matchReason?: string;
  autoApplyEligible?: boolean;
  autoApplyScore?: number;
  applicationStatus?: string; // DISCOVERED, SAVED, APPLIED
}
