import express, { Express } from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import { appConfig } from '@config/app';
import { errorHandler, notFoundHandler } from '@middleware/errorHandler';
import { logger } from '@shared/logger';
import authRoutes from '@domains/auth/routes/auth.routes';
import resumeRoutes from '@domains/resume/routes/resume.routes';
import parserRoutes from '@domains/parser/routes/parser.routes';
import aiRoutes from '@domains/ai/routes/ai.routes';
import templatesRoutes from '@domains/templates/routes/templates.routes';
import exportRoutes from '@domains/export/routes/export.routes';
import atsRoutes from '@domains/ats/routes/ats.routes';
import { tailoringRoutes } from '@domains/tailoring/routes/tailoring.routes';
import { careerGapRoutes } from '@domains/career-gap/routes/career-gap.routes';
import { interviewPrepRoutes } from '@domains/interview-prep/routes/interview-prep.routes';
import { dsaRoutes } from '@domains/dsa/routes/dsa.routes';
import { pieRoutes } from '@domains/pie/routes/pie.routes';
import { aiPlatformRoutes } from './platform/ai/routes/ai-platform.routes';
import { onboardingRoutesV2 } from '@domains/onboarding/routes/onboarding-v2.routes';
import { personalizationRoutes } from '@domains/personalization/routes/personalization.routes';
import { applicationRoutes } from '@domains/applications/routes/application.routes';
import { jobsV2Routes } from '@domains/jobs-v2/routes/jobs-v2.routes';
import { autoApplyRoutes } from '@domains/auto-apply/routes/auto-apply.routes';
import { aiCoachRoutes } from '@domains/ai-coach/routes/ai-coach.routes';
import { oaPlatformRoutes } from '@domains/oa-platform/routes/oa-platform.routes';
import { recruiterPortalRoutes } from '@domains/recruiter-portal/routes/recruiter-portal.routes';
import { adminRoutes } from '@domains/admin/routes/admin.routes';
import { jobIngestionRoutes } from '@domains/job-ingestion/routes/job-ingestion.routes';
import { learningRoutes } from '@domains/learning/routes/learning.routes';
import { interviewIntelligenceRoutes } from '@domains/interview-prep/routes/interview-intelligence.routes';
import { copilotRoutes } from '@domains/copilot/routes/copilot.routes';
import { companyRoutes } from '@domains/company/routes/company.routes';
import { offerRoutes } from '@domains/offers/routes/offer.routes';

export const createApp = (): Express => {
  const app = express();

  // Security middleware
  app.use(helmet());

  // CORS configuration
  app.use(
    cors({
      origin: appConfig.cors.origin,
      credentials: appConfig.cors.credentials,
    })
  );

  // Body parsing
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));

  // Cookie parsing
  app.use(cookieParser());

  // Request logging
  app.use((req, res, next) => {
    logger.info(`→ ${req.method} ${req.path}`);
    next();
  });

  // Health check
  app.get('/health', (req, res) => {
    res.json({
      status: 'ok',
      timestamp: new Date().toISOString(),
    });
  });

  // Register API routes
  app.use('/api/auth', authRoutes);
  app.use('/api/resumes', resumeRoutes);
  app.use('/api/parser', parserRoutes);
  app.use('/api/ai', aiRoutes);
  app.use('/api/templates', templatesRoutes);
  app.use('/api/export', exportRoutes);
  app.use('/api/ats', atsRoutes);
  app.use('/api/tailor', tailoringRoutes);
  app.use('/api/career-gap', careerGapRoutes);
  app.use('/api/interview-prep', interviewPrepRoutes);
  app.use('/api/dsa', dsaRoutes);
  app.use('/api/pie', pieRoutes);
  app.use('/api/ai-platform', aiPlatformRoutes);
  app.use('/api/onboarding', onboardingRoutesV2);
  app.use('/api/personalization', personalizationRoutes);
  app.use('/api/applications', applicationRoutes);
  app.use('/api/jobs-v2', jobsV2Routes);
  app.use('/api/auto-apply', autoApplyRoutes);
  app.use('/api/ai-coach', aiCoachRoutes);
  app.use('/api/oa-platform', oaPlatformRoutes);
  app.use('/api/recruiter-portal', recruiterPortalRoutes);
  app.use('/api/admin', adminRoutes);
  app.use('/api/job-ingestion', jobIngestionRoutes);
  app.use('/api/learning', learningRoutes);
  app.use('/api/interview', interviewIntelligenceRoutes);
  app.use('/api/copilot', copilotRoutes);
  app.use('/api/company', companyRoutes);
  app.use('/api/offers', offerRoutes);

  // Placeholder for routes
  app.get('/api', (req, res) => {
    res.json({
      message: 'Resume Platform API v1',
      version: '1.0.0',
    });
  });

  // 404 handler
  app.use(notFoundHandler);

  // Error handler (must be last)
  app.use(errorHandler);

  return app;
};
