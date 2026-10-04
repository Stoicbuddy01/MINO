import { Schema, model, Document } from 'mongoose';
import type { ApplicationAggregate, ApplicationState } from '../types/application.types';

export interface IApplicationDocument extends Document, Omit<ApplicationAggregate, 'id'> {
  id: string;
}

const timelineSchema = new Schema(
  {
    id: { type: String, required: true },
    state: { type: String, required: true },
    title: { type: String, required: true },
    description: { type: String, default: '' },
    timestamp: { type: String, required: true },
    actor: { type: String, enum: ['CANDIDATE', 'AUTO_APPLY', 'SYSTEM', 'RECRUITER'], default: 'CANDIDATE' },
  },
  { _id: false }
);

const noteSchema = new Schema(
  {
    id: { type: String, required: true },
    author: { type: String, enum: ['CANDIDATE', 'RECRUITER'], default: 'CANDIDATE' },
    content: { type: String, required: true },
    createdAt: { type: String, required: true },
  },
  { _id: false }
);

const taskSchema = new Schema(
  {
    id: { type: String, required: true },
    title: { type: String, required: true },
    dueDate: String,
    completed: { type: Boolean, default: false },
    priority: { type: String, enum: ['HIGH', 'MEDIUM', 'LOW'], default: 'MEDIUM' },
    createdAt: { type: String, required: true },
  },
  { _id: false }
);

const applicationSchema = new Schema<IApplicationDocument>(
  {
    id: { type: String, required: true, unique: true, index: true },
    candidateId: { type: String, required: true, index: true },
    jobId: { type: String, required: true, index: true },
    companyName: { type: String, required: true },
    jobTitle: { type: String, required: true },
    companyLogo: String,
    location: { type: String, default: 'Remote' },
    isRemote: { type: Boolean, default: true },
    salaryRange: { type: String, default: '$120,000 - $160,000' },
    currentState: {
      type: String,
      default: 'SAVED',
      index: true,
    },
    timeline: { type: [timelineSchema], default: [] },
    notes: { type: [noteSchema], default: [] },
    tasks: { type: [taskSchema], default: [] },
    matchScore: { type: Number, default: 85 },
    atsScore: { type: Number, default: 80 },
    resumeVersionId: String,
    coverLetterId: String,
    appliedAt: String,
    oaDeadline: String,
    interviewDate: String,
    offerExpiryDate: String,
    recruiterNotes: String,
  },
  { timestamps: true }
);

export const ApplicationModel = model<IApplicationDocument>('Application', applicationSchema);
export default ApplicationModel;
