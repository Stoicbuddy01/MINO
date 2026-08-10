import { Schema, model, Document } from 'mongoose';
import type { Resume as ResumeType } from '@shared-types/resume';

export interface IResume extends Omit<ResumeType, '_id'>, Document {
  userId: string;
}

const bulletSchema = new Schema(
  {
    _id: { type: String, required: true },
    text: { type: String, default: '' },
  }
);

const experienceSchema = new Schema(
  {
    _id: { type: String, required: true },
    company: String,
    position: String,
    startDate: String,
    endDate: String,
    isCurrent: Boolean,
    description: String,
    bullets: [bulletSchema],
    technologies: [String],
  }
);

const educationSchema = new Schema(
  {
    _id: { type: String, required: true },
    institution: String,
    degree: String,
    field: String,
    startDate: String,
    endDate: String,
    gpa: Number,
    relevantCoursework: [String],
  }
);

const skillCategorySchema = new Schema(
  {
    _id: { type: String, required: true },
    name: String,
    skills: [String],
  }
);

const projectSchema = new Schema(
  {
    _id: { type: String, required: true },
    title: String,
    description: String,
    startDate: String,
    endDate: String,
    link: String,
    technologies: [String],
    bullets: [String],
  }
);

const certificationSchema = new Schema(
  {
    _id: { type: String, required: true },
    title: String,
    issuer: String,
    issueDate: String,
    expirationDate: String,
    credentialUrl: String,
    credentialId: String,
  }
);

const resumeSchema = new Schema<IResume>(
  {
    userId: {
      type: String,
      required: true,
      index: true,
    },
    title: {
      type: String,
      default: 'Untitled Resume',
    },
    personalInfo: {
      fullName: { type: String, default: '' },
      email: { type: String, default: '' },
      phone: { type: String },
      location: { type: String },
      summary: { type: String },
      profileUrl: { type: String },
    },
    summary: String,
    experience: [experienceSchema],
    education: [educationSchema],
    skills: [skillCategorySchema],
    projects: [projectSchema],
    certifications: [certificationSchema],
    template: String,
    templateVersion: String,
    version: { type: Number, default: 1 },
    source: { type: String, enum: ['manual', 'uploaded'], default: 'manual' },
    parsingConfidence: Number,
    rawText: String,
  },
  {
    timestamps: true,
  }
);

export const Resume = model<IResume>('Resume', resumeSchema);
