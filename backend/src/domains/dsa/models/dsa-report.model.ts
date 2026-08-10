import mongoose, { Schema } from 'mongoose';
import { IDSAReportDocument } from '../types/dsa.types';

// ─── Roadmap Subdocuments (V1 — Preserved) ─────────────────────────────────────

const RoadmapTopicSchema = new Schema(
  {
    topic: { type: String, required: true },
    priority: { type: String, enum: ['High', 'Medium', 'Low'], required: true },
    order: { type: Number, required: true },
    rationale: { type: String, required: true },
    easyCount: { type: Number, default: 0 },
    mediumCount: { type: Number, default: 0 },
    hardCount: { type: Number, default: 0 },
    estimatedDays: { type: Number, default: 0 }
  },
  { _id: false }
);

const LegacyProblemSchema = new Schema(
  {
    title: { type: String, required: true },
    topic: { type: String, required: true },
    difficulty: { type: String, enum: ['Easy', 'Medium', 'Hard'], required: true },
    sourceName: { type: String, required: true },
    sourceUrl: { type: String, required: true },
    tags: { type: [String], default: [] }
  },
  { _id: false }
);

// ─── Intelligence Metrics Subdocuments (V3.1) ──────────────────────────────────

const TopicWeightSchema = new Schema(
  {
    topic: { type: String, required: true },
    weight: { type: Number, required: true },
    rationale: { type: String, default: '' }
  },
  { _id: false }
);

const StrengthAreaSchema = new Schema(
  {
    topic: { type: String, required: true },
    reason: { type: String, default: '' }
  },
  { _id: false }
);

const IntelligenceMetricsSchema = new Schema(
  {
    topicWeightage: { type: [TopicWeightSchema], default: [] },
    strongAreas: { type: [StrengthAreaSchema], default: [] },
    weakAreas: { type: [StrengthAreaSchema], default: [] },
    interviewReadinessEstimate: { type: Number, default: 0 },
    readinessExplanation: { type: String, default: '' }
  },
  { _id: false }
);

// ─── Question Set Subdocuments (V3.1) ──────────────────────────────────────────

const QuestionConfidenceSchema = new Schema(
  {
    level: { type: String, enum: ['High', 'Medium', 'Low'], default: 'Medium' },
    reason: { type: String, default: '' }
  },
  { _id: false }
);

const SelectedQuestionSchema = new Schema(
  {
    title: { type: String, required: true },
    topic: { type: String, required: true },
    difficulty: { type: String, enum: ['Easy', 'Medium', 'Hard'], required: true },
    sourceName: { type: String, required: true },
    sourceUrl: { type: String, required: true },
    tags: { type: [String], default: [] },
    confidence: { type: QuestionConfidenceSchema, default: () => ({}) },
    status: {
      type: String,
      enum: ['NOT_STARTED', 'IN_PROGRESS', 'SOLVED', 'REVISION_NEEDED'],
      default: 'NOT_STARTED'
    }
  },
  { _id: false }
);

const QuestionSetSchema = new Schema(
  {
    setNumber: { type: Number, required: true },
    mode: { type: String, enum: ['STANDARD', 'TOPIC', 'COMPANY'], default: 'STANDARD' },
    targetTopic: { type: String, default: null },
    generatedAt: { type: Date, default: Date.now },
    questions: { type: [SelectedQuestionSchema], default: [] }
  },
  { _id: false }
);

// ─── DSA Report Schema (V3.1 Hybrid) ──────────────────────────────────────────

const DSAReportSchema = new Schema<IDSAReportDocument>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    resumeId: { type: Schema.Types.ObjectId, ref: 'Resume', required: true },
    // V3.1 Inputs
    targetCompany: { type: String, default: '' },
    targetRole: { type: String, default: '' },
    experienceLevel: {
      type: String,
      enum: ['Intern', 'Junior', 'Mid', 'Senior', 'Staff'],
      default: 'Mid'
    },
    // Hashing & Cache
    jobDescriptionHash: { type: String, required: true },
    resumeHash: { type: String, required: true },
    jobTitle: { type: String, required: true },
    companyName: { type: String, required: true },
    jobDescriptionSnapshot: { type: String, default: '' },
    // Roadmap Engine (V1 — preserved)
    preparationTrack: {
      type: String,
      enum: ['TIER_1', 'TIER_2', 'SERVICE', 'STARTUP', 'GENERAL'],
      required: true
    },
    readinessScore: { type: Number, required: true },
    recommendedTopics: { type: [String], default: [] },
    roadmap: {
      topics: { type: [RoadmapTopicSchema], default: [] },
      problems: { type: [LegacyProblemSchema], default: [] }
    },
    estimatedTotalDays: { type: Number, required: true },
    estimatedTotalWeeks: { type: Number, required: true },
    // Intelligence Engine (V3.1)
    intelligenceMetrics: { type: IntelligenceMetricsSchema, default: () => ({}) },
    questionSets: { type: [QuestionSetSchema], default: [] },
    // Cross-linking
    sourceInterviewPrepId: { type: Schema.Types.ObjectId, ref: 'InterviewPrepReport', default: null },
    sourceCareerGapId: { type: Schema.Types.ObjectId, default: null },
    // AI metadata
    metadata: {
      provider: { type: String, required: true },
      model: { type: String, required: true },
      promptVersion: { type: String, required: true }
    }
  },
  {
    timestamps: true
  }
);

// V3.1 cache index — uses targetCompany + targetRole + experienceLevel
DSAReportSchema.index({ userId: 1, targetCompany: 1, targetRole: 1, experienceLevel: 1, resumeHash: 1 });
// Legacy V1 cache index (preserved for backward compat)
DSAReportSchema.index({ resumeId: 1, jobDescriptionHash: 1, resumeHash: 1 });

export const DSAReport = mongoose.model<IDSAReportDocument>('DSAReport', DSAReportSchema);
export default DSAReport;
