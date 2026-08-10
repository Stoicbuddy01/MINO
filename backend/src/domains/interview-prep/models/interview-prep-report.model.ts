import mongoose, { Schema } from 'mongoose';
import { IInterviewPrepReportDocument } from '../types/interview-prep.types';

const QuestionSchema = new Schema({
  id: { type: String, required: true },
  question: { type: String, required: true },
  targetTopic: { type: String, required: true },
  sourceInfo: {
    type: { type: String, enum: ['resume', 'jd', 'standard'], required: true },
    referenceName: { type: String, required: true },
    referenceUrl: { type: String }
  }
}, { _id: false });

const InterviewPrepReportSchema = new Schema<IInterviewPrepReportDocument>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    resumeId: { type: Schema.Types.ObjectId, ref: 'Resume', required: true },
    jobDescription: { type: String, required: true },
    jobDescriptionHash: { type: String, required: true },
    resumeHash: { type: String, required: true },
    technicalQuestions: { type: [QuestionSchema], default: [] },
    resumeQuestions: { type: [QuestionSchema], default: [] },
    behavioralQuestions: { type: [QuestionSchema], default: [] },
    transitionQuestions: { type: [QuestionSchema], default: [] },
    alignment: { type: String, enum: ['HIGH_ALIGNMENT', 'MEDIUM_ALIGNMENT', 'LOW_ALIGNMENT'], required: true },
    confidence: { type: Number, required: true },
    reason: { type: String, required: true },
    roleMismatch: { type: Boolean, required: true },
    message: { type: String, default: null },
    questionsGenerated: { type: Boolean, default: false, required: true },
    generationMode: { type: String, enum: ['NORMAL', 'TRANSITION'], default: 'NORMAL', required: true },
    analysisProvider: { type: String, required: true },
    analysisModel: { type: String, required: true },
    promptVersion: { type: String, required: true }
  },
  { 
    timestamps: true,
    toJSON: {
      transform: (doc, ret) => {
        if (
          (!ret.transitionQuestions || ret.transitionQuestions.length === 0) &&
          ret.generationMode === 'TRANSITION' &&
          ret.behavioralQuestions &&
          ret.behavioralQuestions.length > 0
        ) {
          ret.transitionQuestions = ret.behavioralQuestions;
        }
        return ret;
      }
    },
    toObject: {
      transform: (doc, ret) => {
        if (
          (!ret.transitionQuestions || ret.transitionQuestions.length === 0) &&
          ret.generationMode === 'TRANSITION' &&
          ret.behavioralQuestions &&
          ret.behavioralQuestions.length > 0
        ) {
          ret.transitionQuestions = ret.behavioralQuestions;
        }
        return ret;
      }
    }
  }
);

// Index for caching lookup
InterviewPrepReportSchema.index({ resumeId: 1, jobDescriptionHash: 1, resumeHash: 1, questionsGenerated: 1 });

export const InterviewPrepReport = mongoose.model<IInterviewPrepReportDocument>('InterviewPrepReport', InterviewPrepReportSchema);
export default InterviewPrepReport;
