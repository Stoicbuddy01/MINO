import mongoose, { Schema } from 'mongoose';
import { IUserQuestionHistoryDocument } from '../types/dsa.types';

const UserQuestionHistorySchema = new Schema<IUserQuestionHistoryDocument>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    questionTitle: { type: String, required: true },
    topic: { type: String, required: true },
    difficulty: { type: String, required: true },
    company: { type: String, required: true, lowercase: true, trim: true },
    role: { type: String, required: true, lowercase: true, trim: true },
    status: {
      type: String,
      enum: ['NOT_STARTED', 'IN_PROGRESS', 'SOLVED', 'REVISION_NEEDED'],
      default: 'NOT_STARTED'
    },
    servedInReportId: { type: Schema.Types.ObjectId, ref: 'DSAReport', required: true },
    servedInSetNumber: { type: Number, required: true },
    servedAt: { type: Date, default: Date.now }
  },
  {
    timestamps: true
  }
);

// One question per user per company — enables global progress tracking
UserQuestionHistorySchema.index(
  { userId: 1, questionTitle: 1, company: 1 },
  { unique: true }
);

// Fast lookups for excluding previously served questions
UserQuestionHistorySchema.index({ userId: 1, company: 1, topic: 1 });

// Progress analytics
UserQuestionHistorySchema.index({ userId: 1, status: 1 });

export const UserQuestionHistory = mongoose.model<IUserQuestionHistoryDocument>(
  'UserQuestionHistory',
  UserQuestionHistorySchema
);
export default UserQuestionHistory;
