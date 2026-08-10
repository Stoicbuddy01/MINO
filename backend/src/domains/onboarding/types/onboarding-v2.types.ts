export type CandidatePersona =
  | 'STUDENT'
  | 'FRESHER'
  | 'EXPERIENCED_PROFESSIONAL'
  | 'CAREER_SWITCHER'
  | 'RETURNING_PROFESSIONAL';

export type ResumeStrategy =
  | 'UPLOAD_RESUME'
  | 'BUILD_FROM_SCRATCH'
  | 'USE_EXISTING'
  | 'IMPORT_LINKEDIN'
  | 'IMPORT_GITHUB';

export type CompanyCategory = 'FAANG' | 'PRODUCT' | 'STARTUP' | 'SERVICE' | 'GOVERNMENT';

export interface CandidateOnboardingStateV2 {
  isOnboarded: boolean;
  currentStep: number;
  completedSteps: number[];
  persona: CandidatePersona;
  resumeStrategy: ResumeStrategy;
  profileDetails: {
    college?: string;
    degree?: string;
    graduationYear?: number;
    experienceYears?: number;
    skills: string[];
    cgpa?: number;
  };
  careerGoal: {
    roleId: string;
    roleName: string;
    goalVersion: number;
  };
  dreamCompanies: {
    priorityList: Array<{
      companyId: string;
      companyName: string;
      category: CompanyCategory;
      priorityOrder: number;
      isFavorite: boolean;
    }>;
    customCompanies: string[];
    blacklistedCompanies: string[];
  };
  preferredLocations: {
    workMode: ('REMOTE' | 'HYBRID' | 'ONSITE')[];
    cities: string[];
    countries: string[];
  };
  timeline: {
    strategy: 'ASAP' | '30_DAYS' | '60_DAYS' | '90_DAYS' | '180_DAYS' | '365_DAYS' | 'FLEXIBLE';
    targetDate?: string;
  };
  salaryExpectations: {
    currency: 'USD' | 'INR' | 'EUR' | 'GBP';
    minimumSalary: number;
    preferredSalary: number;
    dreamSalary: number;
  };
  autoApplyPreferences: {
    enabled: boolean;
    approvalMode: 'OFF' | 'ASK_BEFORE_APPLY' | 'FULLY_AUTOMATIC';
    minimumMatchPercentage: number;
    maxApplicationsPerDay: number;
    tailorResume: boolean;
    generateCoverLetter: boolean;
    preferredCompaniesOnly: boolean;
    blacklistedCompanies: string[];
  };
  skillVerification: {
    isVerified: boolean;
    verifiedSkills: string[];
    verificationRequestedAt?: string;
  };
  onboardedAt?: string;
}

export interface PlatformInitializationResult {
  candidateId: string;
  initialReadinessScore: number;
  aiWelcomeSummary: string;
  strongAreas: string[];
  weakAreas: string[];
  nextSteps: string[];
  initializedAt: string;
}
