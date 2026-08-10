export type PiePriority = 'critical' | 'high' | 'medium' | 'low';

export type PieModuleHealthStatus = 'healthy' | 'degraded' | 'stale' | 'warming';

export interface PieSkillNode {
  name: string;
  confidence: number;
  source: string;
  lastUpdated: string;
  verified: boolean;
  importance: PiePriority;
  category: string;
  relatedSkills: string[];
  strengthScore: number;
}

export interface PieReadinessBreakdown {
  resume: number;
  projects: number;
  skills: number;
  dsa: number;
  interview: number;
  oa: number;
  communication: number;
  experience: number;
  careerGap: number;
  overall: number;
}

export interface PieRecommendationTopic {
  topic: string;
  priority: number;
  difficulty: string;
  reason: string;
  companyInfluence: number;
  roleInfluence: number;
  careerGapInfluence: number;
}

export interface PieWeakArea {
  area: string;
  category: string;
  priority: PiePriority;
  reason: string;
}

export interface PieTaskSet {
  today: string[];
  weekly: string[];
  monthly: string[];
  companyRoadmaps: string[];
  skillRoadmaps: string[];
}

export interface PieTimelineItem {
  label: string;
  completed: boolean;
  timestamp: string;
}

export interface PieModuleHealthItem {
  module: string;
  status: PieModuleHealthStatus;
  lastUpdated: string;
}

export interface PieCompanyReadiness {
  company: string;
  overall: number;
  resume: number;
  projects: number;
  skills: number;
  dsa: number;
  interview: number;
  oa: number;
}

export interface PieRoleReadiness {
  role: string;
  overall: number;
  requiredSkills: string[];
  missingSkills: string[];
}

export interface PieProfile {
  candidateId: string;
  targetRole?: string;
  targetCompany?: string;
  activeResumeVersion: number;

  profileVersion: number;
  resumeVersion: number;
  skillVersion: number;
  recommendationVersion: number;
  lastUpdated: string;
  resumeIntelligence: {
    resumeScore: number;
    atsScore: number;
    grammarScore: number;
    keywords: string[];
    formattingScore: number;
    weakSections: string[];
    strongSections: string[];
  } | null;
  skillGraph: PieSkillNode[];
  companyReadiness: PieCompanyReadiness[];
  roleReadiness: PieRoleReadiness[];
  careerGapPriorities: Array<{
    area: string;
    priority: PiePriority;
    impact: number;
    reason: string;
  }>;
  recommendations: PieTaskSet;
  progressTimeline: PieTimelineItem[];
  moduleHealth: PieModuleHealthItem[];
}

export interface PieReadinessResponse {
  readiness: PieReadinessBreakdown;
}

export interface PieRecommendationsResponse {
  recommendations: PieTaskSet;
  topics: PieRecommendationTopic[];
  weakAreas: PieWeakArea[];
}

export interface PieSignalInput {
  category: 'resume' | 'career-gap' | 'dsa' | 'interview' | 'oa' | 'jobs' | 'progress';
  sourceModule: string;
  payload: Record<string, unknown>;
}

export interface PieStatusResponse {
  status: 'healthy' | 'warming' | 'degraded';
  candidateId: string;
  profileVersion: number;
  activeResumeVersion: number;
  resumeVersion: number;
  skillVersion: number;
  recommendationVersion: number;
  lastUpdated: string;
  moduleHealth: PieModuleHealthItem[];
}