import { Router } from 'express';
import { interviewPrepController } from '../controllers/interview-prep.controller';
import { authenticate } from '@domains/auth/middleware/auth.middleware';
import { asyncHandler } from '@shared/asyncHandler';

const router = Router();

// Apply authentication middleware to all interview prep routes
router.use(authenticate);

router.post(
  '/generate',
  asyncHandler(interviewPrepController.generate)
);

router.get(
  '/:id',
  asyncHandler(interviewPrepController.getReport)
);

export const interviewPrepRoutes = router;
export default interviewPrepRoutes;
