import { Resume, IResume } from '../models/Resume';
import type { CreateResumeRequest, UpdateResumeRequest } from '@shared-types/resume';
import { pieService } from '@domains/pie/services/pie.service';

export const resumeService = {
  async createResume(userId: string, data: CreateResumeRequest): Promise<IResume> {
    const resume = await Resume.create({
      userId,
      title: 'Untitled Resume',
      personalInfo: {
        fullName: data.personalInfo?.fullName || '',
        email: data.personalInfo?.email || '',
      },
      experience: [],
      education: [],
      skills: [],
      projects: [],
      certifications: [],
      template: 'ats-professional',
      templateVersion: '1.0.0',
      version: 1,
    });

    return resume;
  },

  async getResume(resumeId: string, userId: string): Promise<IResume | null> {
    const resume = await Resume.findOne({ _id: resumeId, userId });
    if (resume && (!resume.template || resume.template === 'modern')) {
      resume.template = 'ats-professional';
      resume.templateVersion = '1.0.0';
      await Resume.updateOne({ _id: resume._id }, { template: 'ats-professional', templateVersion: '1.0.0' });
    }
    return resume;
  },

  async getUserResumes(userId: string): Promise<IResume[]> {
    const resumes = await Resume.find({ userId }).sort({ createdAt: -1 });
    for (const resume of resumes) {
      if (!resume.template || resume.template === 'modern') {
        resume.template = 'ats-professional';
        resume.templateVersion = '1.0.0';
        await Resume.updateOne({ _id: resume._id }, { template: 'ats-professional', templateVersion: '1.0.0' });
      }
    }
    return resumes;
  },

  async updateResume(
    resumeId: string,
    userId: string,
    data: UpdateResumeRequest
  ): Promise<IResume | null> {
    const currentResume = await Resume.findOne({ _id: resumeId, userId });

    if (!currentResume) {
      return null;
    }

    const updateData: any = { ...data };
    if (data.personalInfo) {
      updateData.personalInfo = {
        ...(currentResume.personalInfo ? (currentResume.personalInfo as any).toObject() : {}),
        ...data.personalInfo,
      };
    }

    const resume = await Resume.findOneAndUpdate(
      { _id: resumeId, userId },
      {
        ...updateData,
        version: currentResume.version + 1,
      },
      { new: true }
    );

    if (resume) {
      const keywords = (resume.skills || []).flatMap((cat) => cat.skills || []);
      await pieService.publishEvent({
        type: 'ResumeUpdated',
        candidateId: userId,
        sourceModule: 'resume',
        timestamp: new Date().toISOString(),
        payload: { resumeId: resume._id, version: resume.version },
        signal: {
          category: 'resume',
          sourceModule: 'resume',
          payload: {
            keywords,
            resumeScore: Math.min(100, 70 + keywords.length * 2),
          },
        },
      });
    }

    return resume;
  },

  async deleteResume(resumeId: string, userId: string): Promise<boolean> {
    const result = await Resume.findOneAndDelete({ _id: resumeId, userId });
    return !!result;
  },
};

