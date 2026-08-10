import { Router } from 'express';
import { authenticate } from '@domains/auth/middleware/auth.middleware';
import { aiCoachController } from '../controllers/ai-coach.controller';

const router = Router();

router.use(authenticate);

router.get('/briefing', aiCoachController.getBriefing);
router.post('/chat', aiCoachController.chat);
router.get('/insights', aiCoachController.getInsights);

export const aiCoachRoutes = router;
export default aiCoachRoutes;
