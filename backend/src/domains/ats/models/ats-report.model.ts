import mongoose, { Schema, Document } from 'mongoose';

export interface ISemanticMatch {
  jdSkill: string;
  resumeSkill: string;
  confidence: number;
}

export interface IScoreBreakdown {
  skillCoverage: number;
  experienceRelevance: number;
  projectRelevance: number;
  resumeCompleteness: number;
  qualityScore: number;
}
export interface IAtsAnnotation {
  id: string;
  elementId: string;
  elementType: 'bullet' | 'skill' | 'summary' | 'experience' | 'project' | 'education';
  sectionId: string;
  status: 'red' | 'yellow' | 'green';
  issueCategory: 'verb' | 'metrics' | 'content' | 'completeness' | 'keywords' | 'formatting' | 'other';
  metadata?: {
    rawCategory?: string;
  };
  reason: string;
  recommendation: string;
  priority: 'high' | 'medium' | 'low';
  impactScore: number;
  detectedBy: 'local' | 'ai';
}

export interface IAtsReport extends Document {
  resumeId: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  resumeHash: string;
  jobDescription: string;
  jobDescriptionHash: string;
  atsScore: number;
  scoreBreakdown: IScoreBreakdown;
  exactMatches: string[];
  semanticMatches: ISemanticMatch[];
  missingSkills: string[];
  knownSkills?: string[];
  discoveredSkills?: { skill: string; source: string }[];
  strengths: string[];
  weaknesses: string[];
  recommendations: string[];
  annotations: IAtsAnnotation[];
  generatedAt: Date;
  analysisVersion: string;
  promptVersion: string;
  isStale: boolean;
  analysisProvider?: string;
  analysisModel?: string;
}

const AtsReportSchema: Schema = new Schema({
  resumeId: { type: Schema.Types.ObjectId, ref: 'Resume', required: true },
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  resumeHash: { type: String, required: true },
  jobDescription: { type: String, required: true },
  jobDescriptionHash: { type: String, required: true },
  atsScore: { type: Number, required: true },
  scoreBreakdown: {
    skillCoverage: { type: Number, required: true },
    experienceRelevance: { type: Number, required: true },
    projectRelevance: { type: Number, required: true },
    resumeCompleteness: { type: Number, required: true },
    qualityScore: { type: Number, default: 0 }
  },
  exactMatches: { type: [String], default: [] },
  knownSkills: { type: [String], default: [] },
  discoveredSkills: [{
    skill: { type: String, required: true },
    source: { type: String, required: true }
  }],
  semanticMatches: [{
    jdSkill: { type: String, required: true },
    resumeSkill: { type: String, required: true },
    confidence: { type: Number, required: true }
  }],
  missingSkills: { type: [String], default: [] },
  strengths: { type: [String], default: [] },
  weaknesses: { type: [String], default: [] },
  recommendations: { type: [String], default: [] },
  annotations: [{
    id: { type: String, required: true },
    elementId: { type: String, required: true },
    elementType: { type: String, enum: ['bullet', 'skill', 'summary', 'experience', 'project', 'education'], required: true },
    sectionId: { type: String, required: true },
    status: { type: String, enum: ['red', 'yellow', 'green'], required: true },
    issueCategory: { type: String, enum: ['verb', 'metrics', 'content', 'completeness', 'keywords', 'formatting', 'other'], required: true },
    metadata: {
      rawCategory: { type: String }
    },
    reason: { type: String, required: true },
    recommendation: { type: String },
    priority: { type: String, enum: ['high', 'medium', 'low'], required: true },
    impactScore: { type: Number, required: true, min: 0, max: 100 },
    detectedBy: { type: String, enum: ['local', 'ai'], default: 'local' }
  }],
  generatedAt: { type: Date, default: Date.now },
  analysisVersion: { type: String, default: '2.0.0' },
  promptVersion: { type: String, default: '2.0.0' },
  isStale: { type: Boolean, default: false },
  analysisProvider: { type: String, default: 'local' },
  analysisModel: { type: String }
}, {
  timestamps: true
});

// Indexing for quick cache lookups
AtsReportSchema.index({ resumeId: 1, jobDescriptionHash: 1 });

export const AtsReport = mongoose.model<IAtsReport>('AtsReport', AtsReportSchema);
export default AtsReport;
