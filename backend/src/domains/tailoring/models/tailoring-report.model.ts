import mongoose, { Schema } from 'mongoose';
import { ITailoringReportDocument } from '../types/tailoring.types';

const TailoringReportSchema = new Schema<ITailoringReportDocument>(
  {
    resumeId: { type: Schema.Types.ObjectId, ref: 'Resume', required: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    resumeHash: { type: String, required: true },
    jobDescription: { type: String, required: true },
    jobDescriptionHash: { type: String, required: true },
    tailoredSummary: { type: String, default: '' },
    experienceChanges: [
      {
        experienceId: { type: String, required: true },
        bulletId: { type: String, required: true },
        original: { type: String, required: true },
        suggested: { type: String, required: true },
        reason: { type: String, required: true },
        confidence: { type: Number, required: true, default: 100 },
        warning: { type: String },
      },
    ],
    projectChanges: [
      {
        projectId: { type: String, required: true },
        original: { type: String, required: true },
        suggested: { type: String, required: true },
        reason: { type: String, required: true },
        confidence: { type: Number, required: true, default: 100 },
        warning: { type: String },
      },
    ],
    tailoringScore: {
      beforeScore: { type: Number, required: true },
      afterScore: { type: Number, required: true },
      improvement: { type: Number, required: true },
    },
    changes: [
      {
        id: { type: String, required: true },
        type: { type: String, enum: ['summary', 'experience', 'project'], required: true },
        original: { type: String, required: true },
        suggested: { type: String, required: true },
        reason: { type: String, required: true },
        confidence: { type: Number, required: true, default: 100 },
        warning: { type: String },
      },
    ],
    appliedChangeIds: { type: [String], default: [] },
    status: { type: String, enum: ['generated', 'partially_applied', 'fully_applied'], default: 'generated', required: true },
    promptVersion: { type: String, required: true },
    analysisProvider: { type: String, required: true },
    analysisModel: { type: String, required: true },
    confidence: { type: Number, required: true, default: 100 },
  },
  { timestamps: true }
);

TailoringReportSchema.index({ resumeId: 1, jobDescriptionHash: 1 });

export const TailoringReport = mongoose.model<ITailoringReportDocument>('TailoringReport', TailoringReportSchema);
export default TailoringReport;
