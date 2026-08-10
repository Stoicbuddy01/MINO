// ═══════════════════════════════════════════════════════════════
// Company Intelligence Platform — Types & Data Models
// ═══════════════════════════════════════════════════════════════

export interface CompanyTechStack {
  programmingLanguages: string[];
  frontendStack: string[];
  backendStack: string[];
  cloudDevOps: string[];
  databaseStack: string[];
  aiMlStack: string[];
}

export interface CompanyMetrics {
  openJobsCount: number;
  hiringVelocity: 'HIGH' | 'MODERATE' | 'STABLE';
  topHiringRoles: string[];
  topTechnologies: string[];
  mostRequestedSkills: Array<{ skillName: string; count: number }>;
  remoteRatioPercentage: number;
  internshipAvailable: boolean;
  popularLocations: string[];
  hiringTrend: 'UPTREND' | 'STABLE' | 'SELECTIVE';
}

export interface CompanyMatchScore {
  overallMatchScore: number; // 0-100
  factors: {
    resumeAlignment: number;
    atsCompatibility: number;
    learningProgress: number;
    interviewReadiness: number;
    jobMatchScores: number;
    locationMatch: number;
  };
  whyItMatches: string;
  strengths: string[];
  weaknesses: string[];
  recommendedPreparation: string[];
}

export interface CompanyKnowledgeProfile {
  id: string;
  companyName: string;
  website: string;
  logoUrl?: string;
  industry: string;
  companySize: string;
  headquarters: string;
  hiringStatus: 'ACTIVELY_HIRING' | 'SELECTIVE' | 'HIRING_PAUSE';
  description: string;
  publicCareersUrl: string;
  supportedAtsProvider?: string;
  hiringTags: string[];
  metrics: CompanyMetrics;
  techStack: CompanyTechStack;
  candidateMatch?: CompanyMatchScore;
}

export interface CompanyComparison {
  company1: CompanyKnowledgeProfile;
  company2: CompanyKnowledgeProfile;
  winnerSummary: string;
  matchScoreComparison: { company1Score: number; company2Score: number };
  hiringVelocityComparison: { company1Velocity: string; company2Velocity: string };
  interviewDifficultyComparison: { company1Diff: string; company2Diff: string };
  techStackComparison: { company1Stack: string[]; company2Stack: string[] };
}
