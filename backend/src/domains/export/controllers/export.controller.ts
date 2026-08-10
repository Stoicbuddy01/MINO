import { Response } from 'express';
import { AuthRequest } from '@domains/auth/middleware/auth.middleware';
import { templatesService } from '@domains/templates/services/templates.service';
import { pdfService } from '../services/pdf.service';
import { sendError } from '@shared/apiResponse';
import { z } from 'zod';
import { logger } from '@shared/logger';

const supportedTemplateIds = templatesService.getTemplates().map(t => t.id);

export const exportPdfSchema = z.object({
  templateId: z.string({ message: 'templateId must be a string' })
    .refine((val) => supportedTemplateIds.includes(val) || val === 'modern', {
      message: `Unsupported templateId. Supported values are: ${supportedTemplateIds.join(', ')}`
    }),
  resume: z.object({
    title: z.string().optional(),
    personalInfo: z.object({
      fullName: z.string().default(''),
      email: z.string().default(''),
      phone: z.string().optional().nullable(),
      location: z.string().optional().nullable(),
      summary: z.string().optional().nullable(),
      profileUrl: z.string().optional().nullable(),
    }).optional().nullable(),
    experience: z.array(z.any()).optional().nullable(),
    education: z.array(z.any()).optional().nullable(),
    skills: z.array(z.any()).optional().nullable(),
    projects: z.array(z.any()).optional().nullable(),
    certifications: z.array(z.any()).optional().nullable(),
  })
});

export const exportController = {
  async exportPdf(req: AuthRequest, res: Response) {
    try {
      if (!req.user) {
        return sendError(res, 'UNAUTHORIZED', 'Not authenticated', 401);
      }

      // 1. Validate export payload before rendering
      const parsed = exportPdfSchema.safeParse(req.body);
      if (!parsed.success) {
        return sendError(
          res,
          'VALIDATION_ERROR',
          'Invalid or malformed export payload',
          400,
          parsed.error.format()
        );
      }

      const { templateId, resume } = parsed.data;

      // 2. Render template
      const html = templatesService.renderTemplate(templateId, resume as any);

      // 3. Generate PDF using pdfService (which defaults to PuppeteerPdfProvider)
      const pdfBuffer = await pdfService.generatePdf(html);

      // 4. Set headers and return PDF
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Length', pdfBuffer.length);
      res.setHeader('Content-Disposition', `attachment; filename="${resume.title || 'resume'}.pdf"`);
      res.send(pdfBuffer);
    } catch (error: any) {
      logger.error('Failed to generate PDF', error);
      // In case of Puppeteer timeout or rendering failure
      return sendError(
        res,
        'INTERNAL_ERROR',
        error?.message || 'Failed to generate PDF',
        500
      );
    }
  }
};
