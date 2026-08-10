import { Router } from 'express';
import { optionalAuth } from '@domains/auth/middleware/auth.middleware';
import { copilotController } from '../controllers/copilot.controller';

const router = Router();

router.use(optionalAuth);

router.get('/dashboard', copilotController.getDashboard);
router.get('/daily-briefing', copilotController.getDailyBriefing);
router.post('/chat', copilotController.chat);
router.get('/career-health', copilotController.getCareerHealth);
router.get('/goals', copilotController.getGoals);
router.get('/recommendations', copilotController.getRecommendations);

export const copilotRoutes = router;
export default copilotRoutes;
