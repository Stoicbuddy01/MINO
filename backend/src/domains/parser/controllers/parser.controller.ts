import { Response } from 'express';
import { AuthRequest } from '@domains/auth/middleware/auth.middleware';
import { parserService } from '../services/parser.service';
import { resumeService } from '@domains/resume/services/resume.service';
import { sendSuccess, sendError } from '@shared/apiResponse';
import { cleanupTempFile } from '@middleware/uploadMiddleware';
import { logger } from '@shared/logger';
import fs from 'fs';

export const parserController = {
  async parseResume(req: AuthRequest, res: Response) {
    let tempFilePath: string | null = null;

    try {
      if (!req.user) {
        return sendError(res, 'UNAUTHORIZED', 'Not authenticated', 401);
      }

      if (!req.file) {
        return sendError(res, 'VALIDATION_ERROR', 'No file uploaded', 400);
      }

      tempFilePath = req.file.path;
      logger.debug(`Parser: Processing uploaded file: ${req.file.filename}`);

      // Read file buffer
      const fileBuffer = fs.readFileSync(tempFilePath);

      // Check if debug mode enabled (development only)
      const debug = process.env.NODE_ENV === 'development' && req.query.debug === 'true';

      // Parse the resume
      const parseResult = await parserService.parseFile(fileBuffer, req.file.mimetype, debug);

      // Generate ID for resume
      parseResult.resumeData._id = `resume_${Date.now()}`;

      // Save to database
      const savedResume = await resumeService.createResume(req.user.userId, {
        personalInfo: parseResult.resumeData.personalInfo,
      });

      // Update with full parsed data
      const fullResume = await resumeService.updateResume(
        (savedResume._id as any).toString(),
        req.user.userId,
        parseResult.resumeData
      );

      logger.info(
        `Parser: Successfully saved parsed resume for user ${req.user.userId}`,
        {
          resumeId: fullResume?._id,
          confidence: parseResult.metadata.parsingConfidence,
          warnings: parseResult.metadata.warnings,
        }
      );

      // Build response data
      const responseData: any = {
        resume: fullResume,
        metadata: parseResult.metadata,
      };

      // Only include debug info in development mode
      if (debug && parseResult._debug) {
        responseData._debug = parseResult._debug;
      }

      sendSuccess(res, responseData, 201);
    } catch (error) {
      logger.error('Parser: Failed to parse resume', error);
      const message = error instanceof Error ? error.message : 'Unknown error';
      sendError(res, 'PARSE_FAILED', message, 400);
    } finally {
      // Clean up temp file
      if (tempFilePath) {
        cleanupTempFile(tempFilePath);
      }
    }
  },
};
