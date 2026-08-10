import mongoose, { Schema } from 'mongoose';
import { ICompanyRoleProfileDocument } from '../types/dsa.types';

const CompanyRoleProfileSchema = new Schema<ICompanyRoleProfileDocument>(
  {
    companyName: { type: String, required: true, lowercase: true, trim: true },
    roleName: { type: String, required: true, lowercase: true, trim: true },
    topicWeights: { type: Schema.Types.Mixed, default: {} },
    difficultyBias: {
      easy: { type: Number, default: 25 },
      medium: { type: Number, default: 50 },
      hard: { type: Number, default: 25 }
    },
    frequentlyTestedConcepts: { type: [String], default: [] },
    interviewRoundPreferences: { type: [String], default: [] }
  },
  {
    timestamps: true
  }
);

CompanyRoleProfileSchema.index({ companyName: 1, roleName: 1 }, { unique: true });

export const CompanyRoleProfile = mongoose.model<ICompanyRoleProfileDocument>(
  'CompanyRoleProfile',
  CompanyRoleProfileSchema
);
export default CompanyRoleProfile;
