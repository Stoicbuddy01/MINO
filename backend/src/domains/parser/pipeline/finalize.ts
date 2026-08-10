import type { Resume } from '@shared-types/resume';

export const finalizeStage = (
  resume: Partial<Resume>,
  confidence: number,
  warnings: string[]
): Resume => {
  const now = new Date().toISOString();

  const finalResume: Resume = {
    _id: '', // Will be set by controller/service
    userId: '', // Will be set by controller/service
    personalInfo: resume.personalInfo || {
      fullName: '',
      email: '',
    },
    summary: resume.summary,
    experience: resume.experience || [],
    education: resume.education || [],
    skills: resume.skills || [],
    projects: resume.projects,
    certifications: resume.certifications,
    template: resume.template,
    createdAt: now,
    updatedAt: now,
    version: 1,
  };

  return finalResume;
};
