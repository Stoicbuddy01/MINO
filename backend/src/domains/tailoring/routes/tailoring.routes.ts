import { Router } from 'express';
import { tailoringController } from '../controllers/tailoring.controller';
import { authenticate } from '@domains/auth/middleware/auth.middleware';
import { aiUsageLimiter } from '@domains/ai/middleware/ai-usage.middleware';
import { asyncHandler } from '@shared/asyncHandler';

const router = Router();

// Apply authentication middleware to all tailoring routes
router.use(authenticate);

router.post(
  '/analyze',
  asyncHandler(tailoringController.analyze)
);

router.post(
  '/generate',
  aiUsageLimiter('resume-tailoring', 'TAILORING_DAILY_LIMIT'),
  asyncHandler(tailoringController.generate)
);

router.get(
  '/:id',
  asyncHandler(tailoringController.getReport)
);

router.post(
  '/apply',
  asyncHandler(tailoringController.apply)
);

export const tailoringRoutes = router;
export default tailoringRoutes;
