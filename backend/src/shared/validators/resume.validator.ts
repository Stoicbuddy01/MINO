import { z } from 'zod';
import type { Resume, PersonalInfo, Experience, Education, SkillCategory, Certification, Project } from '@shared-types/resume';

// Upload validation
export const uploadFileSchema = z.object({
  filename: z.string().min(1),
  mimetype: z.enum(['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document']),
  size: z.number().max(5 * 1024 * 1024, 'File size must be less than 5MB'),
});

// Personal info validation
const personalInfoSchema = z.object({
  fullName: z.string().min(1, 'Full name is required'),
  email: z.string().email('Invalid email format'),
  phone: z.string().optional(),
  location: z.string().optional(),
  summary: z.string().optional(),
  profileUrl: z.string().url().optional(),
});

// Experience validation
const bulletItemSchema = z.object({
  _id: z.string(),
  text: z.string(),
});

const experienceSchema = z.object({
  _id: z.string(),
  company: z.string().min(1),
  position: z.string().min(1),
  startDate: z.string(),
  endDate: z.string().optional(),
  isCurrent: z.boolean(),
  description: z.string().optional(),
  bullets: z.array(bulletItemSchema),
  technologies: z.array(z.string()).optional(),
});

// Education validation
const educationSchema = z.object({
  _id: z.string(),
  institution: z.string().min(1),
  degree: z.string().min(1),
  field: z.string().min(1),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  gpa: z.number().optional(),
  relevantCoursework: z.array(z.string()).optional(),
});

// Skills validation
const skillCategorySchema = z.object({
  _id: z.string(),
  name: z.string().min(1),
  skills: z.array(z.string()).min(1),
});

// Certification validation
const certificationSchema = z.object({
  _id: z.string(),
  title: z.string().min(1),
  issuer: z.string().min(1),
  issueDate: z.string().optional(),
  expirationDate: z.string().optional(),
  credentialUrl: z.string().url().optional(),
  credentialId: z.string().optional(),
});

// Project validation
const projectSchema = z.object({
  _id: z.string(),
  title: z.string().min(1),
  description: z.string().min(1),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  link: z.string().url().optional(),
  technologies: z.array(z.string()).min(1),
  bullets: z.array(z.string()).optional(),
});

// Full Resume validation
export const resumeJsonSchema = z.object({
  _id: z.string().optional(),
  userId: z.string().optional(),
  title: z.string().optional(),
  personalInfo: personalInfoSchema,
  summary: z.string().optional(),
  experience: z.array(experienceSchema).default([]),
  education: z.array(educationSchema).default([]),
  skills: z.array(skillCategorySchema).default([]),
  projects: z.array(projectSchema).optional(),
  certifications: z.array(certificationSchema).optional(),
  template: z.string().optional(),
  createdAt: z.string().optional(),
  updatedAt: z.string().optional(),
  version: z.number().default(1),
}).passthrough();

export type UploadFileInput = z.infer<typeof uploadFileSchema>;
export type ResumeJsonOutput = z.infer<typeof resumeJsonSchema>;
