import { Schema, model, Document } from 'mongoose';

export interface ICareerGoalHistoryDocument extends Document {
  candidateId: string;
  version: number;
  roleId: string;
  roleName: string;
  previousRoleId?: string;
  reason?: string;
  createdAt: Date;
}

const careerGoalHistorySchema = new Schema<ICareerGoalHistoryDocument>(
  {
    candidateId: { type: String, required: true, index: true },
    version: { type: Number, required: true },
    roleId: { type: String, required: true },
    roleName: { type: String, required: true },
    previousRoleId: String,
    reason: String,
    createdAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export const CareerGoalHistoryModel = model<ICareerGoalHistoryDocument>(
  'CareerGoalHistory',
  careerGoalHistorySchema
);
