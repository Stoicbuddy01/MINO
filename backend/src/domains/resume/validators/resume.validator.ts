import { z } from 'zod';

export const personalInfoSchema = z.object({
  fullName: z.string().default(''),
  email: z.string().default(''),
  phone: z.string().optional(),
  location: z.string().optional(),
  summary: z.string().optional(),
  profileUrl: z.string().optional(),
});

export const experienceSchema = z.object({
  _id: z.string(),
  company: z.string(),
  position: z.string(),
  startDate: z.string(),
  endDate: z.string().optional(),
  isCurrent: z.boolean(),
  description: z.string().optional(),
  bullets: z.array(z.object({ _id: z.string(), text: z.string() })),
  technologies: z.array(z.string()).optional(),
});

export const educationSchema = z.object({
  _id: z.string(),
  institution: z.string(),
  degree: z.string(),
  field: z.string(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  gpa: z.number().optional(),
  relevantCoursework: z.array(z.string()).optional(),
});

export const skillCategorySchema = z.object({
  _id: z.string(),
  name: z.string(),
  skills: z.array(z.string()),
});

export const projectSchema = z.object({
  _id: z.string(),
  title: z.string(),
  description: z.string(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  link: z.string().optional(),
  technologies: z.array(z.string()),
  bullets: z.array(z.string()).optional(),
});

export const certificationSchema = z.object({
  _id: z.string(),
  title: z.string(),
  issuer: z.string(),
  issueDate: z.string().optional(),
  expirationDate: z.string().optional(),
  credentialUrl: z.string().optional(),
  credentialId: z.string().optional(),
});

export const createResumeSchema = z.object({
  title: z.string().optional(),
  personalInfo: personalInfoSchema.optional(),
});

export const updateResumeSchema = z.object({
  title: z.string().optional(),
  personalInfo: personalInfoSchema.partial().optional(),
  summary: z.string().optional(),
  experience: z.array(experienceSchema).optional(),
  education: z.array(educationSchema).optional(),
  skills: z.array(skillCategorySchema).optional(),
  projects: z.array(projectSchema).optional(),
  certifications: z.array(certificationSchema).optional(),
  template: z.string().optional(),
  templateVersion: z.string().optional(),
}).strict();
