import mongoose, { Schema } from 'mongoose';
import { ICompanyProfileDocument } from '../types/dsa.types';

const CompanyProfileSchema = new Schema<ICompanyProfileDocument>(
  {
    companyName: { type: String, required: true, unique: true, lowercase: true, trim: true },
    tier: {
      type: String,
      enum: ['TIER_1', 'TIER_2', 'SERVICE', 'STARTUP', 'GENERAL'],
      required: true
    },
    topicWeights: { type: Schema.Types.Mixed, default: {} },
    difficultyDistribution: {
      easy: { type: Number, default: 20 },
      medium: { type: Number, default: 50 },
      hard: { type: Number, default: 30 }
    },
    similarCompanies: { type: [String], default: [] },
    interviewRounds: { type: [String], default: [] },
    rolePreferences: { type: Schema.Types.Mixed, default: {} }
  },
  {
    timestamps: true
  }
);

CompanyProfileSchema.index({ companyName: 1 }, { unique: true });
CompanyProfileSchema.index({ tier: 1 });

export const CompanyProfile = mongoose.model<ICompanyProfileDocument>(
  'CompanyProfile',
  CompanyProfileSchema
);
export default CompanyProfile;
