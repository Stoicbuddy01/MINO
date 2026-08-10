import { Router } from 'express';
import { careerGapController } from '../controllers/career-gap.controller';
import { authenticate } from '@domains/auth/middleware/auth.middleware';
import { aiUsageLimiter } from '@domains/ai/middleware/ai-usage.middleware';
import { asyncHandler } from '@shared/asyncHandler';

const router = Router();

// Apply authentication middleware to all career gap routes
router.use(authenticate);

router.post(
  '/generate',
  aiUsageLimiter('career-gap', 'CAREER_GAP_DAILY_LIMIT'),
  asyncHandler(careerGapController.generate)
);

router.get(
  '/:id',
  asyncHandler(careerGapController.getReport)
);

export const careerGapRoutes = router;
export default careerGapRoutes;
