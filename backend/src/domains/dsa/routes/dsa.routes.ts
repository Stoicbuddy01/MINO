import { Router } from 'express';
import { dsaController } from '../controllers/dsa.controller';
import { authenticate } from '@domains/auth/middleware/auth.middleware';
import { asyncHandler } from '@shared/asyncHandler';

const router = Router();

// Apply authentication middleware to all DSA routes
router.use(authenticate);

router.post('/generate', asyncHandler(dsaController.generate));
router.post('/topic-practice', asyncHandler(dsaController.generateTopicPractice));
router.post('/company-practice', asyncHandler(dsaController.generateCompanyPractice));
router.get('/history', asyncHandler(dsaController.getHistory));

router.post('/:id/next-set', asyncHandler(dsaController.generateNextSet));
router.patch('/:id/question-status', asyncHandler(dsaController.updateQuestionStatus));
router.get('/:id', asyncHandler(dsaController.getReport));

export const dsaRoutes = router;
export default dsaRoutes;
