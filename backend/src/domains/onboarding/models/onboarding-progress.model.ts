import { Schema, model, Document } from 'mongoose';
import type { CandidateOnboardingStateV2 } from '../types/onboarding-v2.types';

export interface IOnboardingProgressDocument extends Document, CandidateOnboardingStateV2 {
  candidateId: string;
  createdAt: Date;
  updatedAt: Date;
}

const onboardingProgressSchema = new Schema<IOnboardingProgressDocument>(
  {
    candidateId: { type: String, required: true, unique: true, index: true },
    isOnboarded: { type: Boolean, default: false, index: true },
    currentStep: { type: Number, default: 1 },
    completedSteps: { type: [Number], default: [] },
    persona: {
      type: String,
      enum: ['STUDENT', 'FRESHER', 'EXPERIENCED_PROFESSIONAL', 'CAREER_SWITCHER', 'RETURNING_PROFESSIONAL'],
      default: 'FRESHER',
    },
    resumeStrategy: {
      type: String,
      enum: ['UPLOAD_RESUME', 'BUILD_FROM_SCRATCH', 'USE_EXISTING', 'IMPORT_LINKEDIN', 'IMPORT_GITHUB'],
      default: 'UPLOAD_RESUME',
    },
    profileDetails: { type: Schema.Types.Mixed, default: { skills: [] } },
    careerGoal: { type: Schema.Types.Mixed, default: { roleId: 'frontend_developer', roleName: 'Frontend Engineer', goalVersion: 1 } },
    dreamCompanies: { type: Schema.Types.Mixed, default: { priorityList: [], customCompanies: [], blacklistedCompanies: [] } },
    preferredLocations: { type: Schema.Types.Mixed, default: { workMode: ['REMOTE'], cities: [], countries: [] } },
    timeline: { type: Schema.Types.Mixed, default: { strategy: '90_DAYS' } },
    salaryExpectations: { type: Schema.Types.Mixed, default: { currency: 'USD', minimumSalary: 60000, preferredSalary: 90000, dreamSalary: 120000 } },
    autoApplyPreferences: {
      type: Schema.Types.Mixed,
      default: {
        enabled: false,
        approvalMode: 'ASK_BEFORE_APPLY',
        minimumMatchPercentage: 75,
        maxApplicationsPerDay: 10,
        tailorResume: true,
        generateCoverLetter: true,
        preferredCompaniesOnly: false,
        blacklistedCompanies: [],
      },
    },
    skillVerification: { type: Schema.Types.Mixed, default: { isVerified: false, verifiedSkills: [] } },
    onboardedAt: Date,
  },
  { timestamps: true }
);

export const OnboardingProgressModel = model<IOnboardingProgressDocument>(
  'OnboardingProgress',
  onboardingProgressSchema
);
