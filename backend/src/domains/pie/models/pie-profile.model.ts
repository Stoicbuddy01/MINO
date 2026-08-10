import { Schema, model, Document } from 'mongoose';
import type { PieProfile as PieProfileShape } from '../types/pie.types';

export interface IPieProfileDocument extends PieProfileShape, Document {
  candidateId: string;
}

const pieSkillNodeSchema = new Schema(
  {
    name: { type: String, required: true },
    confidence: { type: Number, required: true },
    source: { type: String, required: true },
    lastUpdated: { type: String, required: true },
    verified: { type: Boolean, default: false },
    importance: { type: String, required: true },
    category: { type: String, required: true },
    relatedSkills: { type: [String], default: [] },
    strengthScore: { type: Number, required: true },
  },
  { _id: false }
);

const pieModuleHealthSchema = new Schema(
  {
    module: { type: String, required: true },
    status: { type: String, required: true },
    lastUpdated: { type: String, required: true },
  },
  { _id: false }
);

const pieTimelineSchema = new Schema(
  {
    label: { type: String, required: true },
    completed: { type: Boolean, required: true },
    timestamp: { type: String, required: true },
  },
  { _id: false }
);

const pieProfileSchema = new Schema<IPieProfileDocument>(
  {
    candidateId: { type: String, required: true, unique: true, index: true },
    activeResumeVersion: { type: Number, default: 1 },
    profileVersion: { type: Number, default: 1 },
    resumeVersion: { type: Number, default: 1 },
    skillVersion: { type: Number, default: 1 },
    recommendationVersion: { type: Number, default: 1 },
    lastUpdated: { type: String, required: true },
    resumeIntelligence: {
      resumeScore: Number,
      atsScore: Number,
      grammarScore: Number,
      keywords: { type: [String], default: [] },
      formattingScore: Number,
      weakSections: { type: [String], default: [] },
      strongSections: { type: [String], default: [] },
    },
    skillGraph: { type: [pieSkillNodeSchema], default: [] },
    companyReadiness: { type: [Object], default: [] },
    roleReadiness: { type: [Object], default: [] },
    careerGapPriorities: { type: [Object], default: [] },
    recommendations: { type: Schema.Types.Mixed, default: {} },
    progressTimeline: { type: [pieTimelineSchema], default: [] },
    moduleHealth: { type: [pieModuleHealthSchema], default: [] },
  },
  { timestamps: true }
);

export const PieProfile = model<IPieProfileDocument>('PieProfile', pieProfileSchema);