import mongoose, { Schema } from 'mongoose';
import { IDSAProblemDocument } from '../types/dsa.types';

export const DSAProblemSchema = new Schema<IDSAProblemDocument>(
  {
    title: { type: String, required: true },
    topic: { type: String, required: true },
    difficulty: { type: String, enum: ['Easy', 'Medium', 'Hard'], required: true },
    sourceName: { type: String, enum: ['LeetCode', 'NeetCode', 'GeeksforGeeks'], required: true },
    sourceUrl: { type: String, required: true },
    tags: { type: [String], default: [] },
    companies: { type: [String], default: [] },
    roles: { type: [String], default: [] },
    frequency: { type: Number, default: 5, min: 1, max: 10 },
    lastReportedYear: { type: Number, default: 2024 }
  },
  {
    timestamps: true
  }
);

// Index for fast filtering by topic, difficulty, and frequency
DSAProblemSchema.index({ topic: 1, difficulty: 1, frequency: -1 });
// Index for company-based lookups
DSAProblemSchema.index({ companies: 1, topic: 1 });

export const DSAProblem = mongoose.model<IDSAProblemDocument>('DSAProblem', DSAProblemSchema);
export default DSAProblem;
