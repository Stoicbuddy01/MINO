import { Request, Response } from 'express';
import { templatesService } from '../services/templates.service';
import { sendSuccess, sendError } from '@shared/apiResponse';

export const templatesController = {
  /**
   * Lists available resume templates.
   */
  async listTemplates(req: Request, res: Response): Promise<any> {
    try {
      const templates = templatesService.getTemplates();
      return res.status(200).json({
        success: true,
        data: templates,
      });
    } catch (error: any) {
      return sendError(res, 'INTERNAL_ERROR', error.message || 'Failed to list templates', 500);
    }
  },

  /**
   * Generates a preview HTML from local in-memory Resume JSON.
   */
  async previewTemplate(req: Request, res: Response): Promise<any> {
    try {
      const { id } = req.params;
      const resume = req.body;

      if (!resume) {
        return sendError(res, 'VALIDATION_ERROR', 'Resume JSON data is required in the body', 400);
      }

      const html = templatesService.renderTemplate(id as string, resume);

      return res.status(200).json({
        success: true,
        data: {
          html,
        },
      });
    } catch (error: any) {
      return sendError(res, 'INTERNAL_ERROR', error.message || 'Failed to generate template preview', 500);
    }
  },


};

export default templatesController;
