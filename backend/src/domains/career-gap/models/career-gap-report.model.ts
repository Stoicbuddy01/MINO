import mongoose, { Schema } from 'mongoose';
import { ICareerGapReportDocument } from '../types/career-gap.types';

const CareerGapReportSchema = new Schema<ICareerGapReportDocument>(
  {
    resumeId: { type: Schema.Types.ObjectId, ref: 'Resume', required: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    resumeHash: { type: String, required: true },
    careerGoalHash: { type: String, required: true },
    currentLevel: { type: String, required: true },
    careerGoal: {
      targetRole: { type: String, required: true },
      targetCompany: { type: String },
      timelineMonths: { type: Number },
    },
    missingSkills: { type: [String], default: [] },
    missingTechnologies: { type: [String], default: [] },
    missingKnowledge: { type: [String], default: [] },
    missingProjects: { type: [String], default: [] },
    recommendedProjects: [
      {
        title: { type: String, required: true },
        description: { type: String, required: true },
        technologies: { type: [String], default: [] },
        difficulty: { type: String, enum: ['Beginner', 'Intermediate', 'Advanced'], required: true },
      },
    ],
    learningRoadmap: {
      phases: [
        {
          phaseName: { type: String, required: true },
          tasks: { type: [String], default: [] },
        },
      ],
    },
    analysisMetadata: {
      promptVersion: { type: String, required: true },
      provider: { type: String, required: true },
      model: { type: String, required: true },
    },
  },
  { timestamps: true }
);

CareerGapReportSchema.index({ resumeId: 1, careerGoalHash: 1 });

export const CareerGapReport = mongoose.model<ICareerGapReportDocument>('CareerGapReport', CareerGapReportSchema);
export default CareerGapReport;
