import { Router } from 'express';
import { optionalAuth } from '@domains/auth/middleware/auth.middleware';
import { interviewIntelligenceController } from '../controllers/interview-intelligence.controller';

const router = Router();

router.use(optionalAuth);

router.get('/dashboard', interviewIntelligenceController.getDashboard);
router.get('/company-insights', interviewIntelligenceController.getCompanyInsights);
router.get('/profile/:applicationId', interviewIntelligenceController.getProfile);
router.get('/questions/:applicationId', interviewIntelligenceController.getQuestions);
router.get('/plan/:applicationId', interviewIntelligenceController.getPlan);
router.post('/evaluate', interviewIntelligenceController.evaluateAnswer);
router.post('/mock', interviewIntelligenceController.evaluateAnswer); // alias for mock evaluation

export const interviewIntelligenceRoutes = router;
export default interviewIntelligenceRoutes;
