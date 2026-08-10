import { Router } from 'express';
import { authenticate } from '@domains/auth/middleware/auth.middleware';
import { autoApplyController } from '../controllers/auto-apply.controller';

const router = Router();

router.use(authenticate);

router.post('/run', autoApplyController.runPipeline);
router.get('/approval-queue', autoApplyController.getApprovalQueue);
router.post('/approve/:id', autoApplyController.approve);
router.post('/reject/:id', autoApplyController.reject);
router.get('/stats', autoApplyController.getStats);
router.get('/submission-events', autoApplyController.getSubmissionEvents);
router.get('/retry-queue', autoApplyController.getRetryQueue);

export const autoApplyRoutes = router;
export default autoApplyRoutes;
