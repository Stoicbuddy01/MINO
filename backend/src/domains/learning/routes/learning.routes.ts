import { Router } from 'express';
import { optionalAuth } from '@domains/auth/middleware/auth.middleware';
import { learningController } from '../controllers/learning.controller';

const router = Router();

router.use(optionalAuth);

router.get('/dashboard', learningController.getDashboard);
router.get('/roadmap', learningController.getRoadmap);
router.get('/skill-gap', learningController.getSkillGap);
router.get('/market-demand', learningController.getMarketDemand);
router.post('/progress', learningController.updateProgress);

export const learningRoutes = router;
export default learningRoutes;
