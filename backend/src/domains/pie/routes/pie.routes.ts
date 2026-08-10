import { Router } from 'express';
import { authenticate } from '@domains/auth/middleware/auth.middleware';
import { asyncHandler } from '@shared/asyncHandler';
import { pieController } from '../controllers/pie.controller';

const router = Router();

router.use(authenticate);

router.get('/status', asyncHandler(pieController.getStatus));
router.get('/profile', asyncHandler(pieController.getProfile));
router.get('/readiness', asyncHandler(pieController.getReadiness));
router.get('/company-readiness', asyncHandler(pieController.getCompanyReadiness));
router.get('/role-readiness', asyncHandler(pieController.getRoleReadiness));
router.get('/skills', asyncHandler(pieController.getSkills));
router.get('/recommendations', asyncHandler(pieController.getRecommendations));
router.get('/progress', asyncHandler(pieController.getProgress));
router.get('/module-health', asyncHandler(pieController.getModuleHealth));
router.patch('/profile', asyncHandler(pieController.updateProfile));
router.post('/events', asyncHandler(pieController.publishEvent));
router.post('/recalculate', asyncHandler(pieController.recalculate));
router.post('/invalidate', asyncHandler(pieController.invalidateProfile));

export const pieRoutes = router;
export default pieRoutes;