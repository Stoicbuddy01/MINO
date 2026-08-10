import { Response } from 'express';
import { AuthRequest } from '@domains/auth/middleware/auth.middleware';
import { resumeService } from '../services/resume.service';
import { resumeParserService } from '../services/resume-parser.service';
import { cleanupTempFile } from '@middleware/uploadMiddleware';
import { sendSuccess, sendError } from '@shared/apiResponse';
import type { CreateResumeRequest } from '@shared-types/resume';
import { createResumeSchema, updateResumeSchema } from '../validators/resume.validator';
import { pieService } from '@domains/pie/services/pie.service';

const getResumeId = (id: string | string[]): string => {
  return Array.isArray(id) ? id[0] : id;
};

export const resumeController = {
  async createResume(req: AuthRequest, res: Response) {
    try {
      if (!req.user) {
        return sendError(res, 'UNAUTHORIZED', 'Not authenticated', 401);
      }

      const parsed = createResumeSchema.safeParse(req.body);
      if (!parsed.success) {
        return sendError(res, 'VALIDATION_ERROR', 'Invalid resume payload data', 400, parsed.error.format());
      }

      // Default empty personal info if none provided for deterministic starter
      const personalInfo = parsed.data.personalInfo || { fullName: '', email: '' };

      const resume = await resumeService.createResume(req.user.userId, {
        personalInfo,
      });

      await pieService.publishEvent({
        type: 'ResumeUploaded',
        candidateId: req.user.userId,
        sourceModule: 'resume',
        timestamp: new Date().toISOString(),
        payload: { resumeId: resume._id.toString(), resumeVersion: resume.version },
        signal: {
          category: 'resume',
          sourceModule: 'resume',
          payload: pieService.mergeResumeFromResume(resume as any),
        }
      });

      sendSuccess(res, resume, 201);
    } catch (error) {
      sendError(res, 'INTERNAL_ERROR', 'Failed to create resume', 500);
    }
  },

  async getResume(req: AuthRequest, res: Response) {
    try {
      if (!req.user) {
        return sendError(res, 'UNAUTHORIZED', 'Not authenticated', 401);
      }

      const resumeId = getResumeId(req.params.id);
      const resume = await resumeService.getResume(resumeId, req.user.userId);

      if (!resume) {
        return sendError(res, 'NOT_FOUND', 'Resume not found', 404);
      }

      sendSuccess(res, resume);
    } catch (error) {
      sendError(res, 'INTERNAL_ERROR', 'Failed to fetch resume', 500);
    }
  },

  async listResumes(req: AuthRequest, res: Response) {
    try {
      if (!req.user) {
        return sendError(res, 'UNAUTHORIZED', 'Not authenticated', 401);
      }

      const resumes = await resumeService.getUserResumes(req.user.userId);

      sendSuccess(res, resumes);
    } catch (error) {
      sendError(res, 'INTERNAL_ERROR', 'Failed to fetch resumes', 500);
    }
  },

  async updateResume(req: AuthRequest, res: Response) {
    try {
      if (!req.user) {
        return sendError(res, 'UNAUTHORIZED', 'Not authenticated', 401);
      }

      const resumeId = getResumeId(req.params.id);
      const parsed = updateResumeSchema.safeParse(req.body);
      if (!parsed.success) {
        return sendError(res, 'VALIDATION_ERROR', 'Invalid update payload data', 400, parsed.error.format());
      }

      const resume = await resumeService.updateResume(resumeId, req.user.userId, parsed.data);

      if (!resume) {
        return sendError(res, 'NOT_FOUND', 'Resume not found', 404);
      }

      await pieService.publishEvent({
        type: 'ResumeUpdated',
        candidateId: req.user.userId,
        sourceModule: 'resume',
        timestamp: new Date().toISOString(),
        payload: { resumeId, version: resume.version },
        signal: {
          category: 'resume',
          sourceModule: 'resume',
          payload: pieService.mergeResumeFromResume(resume as any),
        }
      });

      sendSuccess(res, resume);
    } catch (error) {
      sendError(res, 'INTERNAL_ERROR', 'Failed to update resume', 500);
    }
  },

  async deleteResume(req: AuthRequest, res: Response) {
    try {
      if (!req.user) {
        return sendError(res, 'UNAUTHORIZED', 'Not authenticated', 401);
      }

      const resumeId = getResumeId(req.params.id);
      const success = await resumeService.deleteResume(resumeId, req.user.userId);

      if (!success) {
        return sendError(res, 'NOT_FOUND', 'Resume not found', 404);
      }

      await pieService.publishEvent({
        type: 'ResumeDeleted',
        candidateId: req.user.userId,
        sourceModule: 'resume',
        timestamp: new Date().toISOString(),
        payload: { resumeId },
        signal: {
          category: 'progress',
          sourceModule: 'resume',
          payload: { label: 'Resume deleted' },
        }
      });

      sendSuccess(res, { message: 'Resume deleted successfully' });
    } catch (error) {
      sendError(res, 'INTERNAL_ERROR', 'Failed to delete resume', 500);
    }
  },

  async importResume(req: AuthRequest, res: Response) {
    try {
      if (!req.user) {
        return sendError(res, 'UNAUTHORIZED', 'Not authenticated', 401);
      }

      const file = req.file;
      if (!file) {
        return sendError(res, 'VALIDATION_ERROR', 'A file is required for resume import', 400);
      }

      // Read file buffer
      const fs = await import('fs');
      const fileBuffer = fs.readFileSync(file.path);

      // Parse resume
      const { parsedData, rawText } = await resumeParserService.parseResume(
        fileBuffer,
        file.mimetype
      );

      // Create new resume document in the database
      const { Resume: ResumeModel } = await import('../models/Resume');
      const resume = await ResumeModel.create({
        userId: req.user.userId,
        title: file.originalname.substring(0, file.originalname.lastIndexOf('.')) || 'Imported Resume',
        personalInfo: parsedData.personalInfo,
        summary: parsedData.summary,
        experience: parsedData.experience,
        education: parsedData.education,
        skills: parsedData.skills,
        projects: parsedData.projects,
        certifications: parsedData.certifications,
        template: 'ats-professional',
        templateVersion: '1.0.0',
        version: 1,
        source: 'uploaded',
        parsingConfidence: parsedData.parsingConfidence,
        rawText,
      });

      await pieService.publishEvent({
        type: 'ResumeUploaded',
        candidateId: req.user.userId,
        sourceModule: 'resume',
        timestamp: new Date().toISOString(),
        payload: { resumeId: resume._id.toString(), source: 'uploaded' },
        signal: {
          category: 'resume',
          sourceModule: 'resume',
          payload: pieService.mergeResumeFromResume(resume as any),
        }
      });

      sendSuccess(res, resume, 201, 'Resume imported successfully');
    } catch (error: any) {
      console.error('Failed to import resume', error);
      sendError(res, 'INTERNAL_ERROR', error.message || 'Failed to import resume', 500);
    } finally {
      if (req.file) {
        cleanupTempFile(req.file.path);
      }
    }
  },
};
