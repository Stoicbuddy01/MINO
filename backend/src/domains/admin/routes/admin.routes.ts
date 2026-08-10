import { Router } from 'express';
import { authenticate } from '@domains/auth/middleware/auth.middleware';
import { adminController } from '../controllers/admin.controller';

const router = Router();

router.use(authenticate);

router.get('/metrics', adminController.getMetrics);
router.get('/feature-flags', adminController.getFeatureFlags);
router.post('/feature-flags/:key/toggle', adminController.toggleFeatureFlag);
router.get('/ai-ops', adminController.getAIOperations);
router.get('/audit-logs', adminController.getAuditLogs);

export const adminRoutes = router;
export default adminRoutes;
