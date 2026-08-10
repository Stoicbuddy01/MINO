import { Router } from 'express';
import { atsController } from '../controllers/ats.controller';
import { authenticate } from '@domains/auth/middleware/auth.middleware';
import { asyncHandler } from '@shared/asyncHandler';

const router = Router();

// Apply authentication middleware to all ATS routes
router.use(authenticate);

router.post('/analyze', asyncHandler(atsController.analyze));
router.get('/report/:resumeId', asyncHandler(atsController.getLatestReport));

export default router;
