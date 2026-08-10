import { Router } from 'express';
import { authenticate } from '@domains/auth/middleware/auth.middleware';
import { recruiterPortalController } from '../controllers/recruiter-portal.controller';

const router = Router();

router.use(authenticate);

router.get('/jobs', recruiterPortalController.getJobs);
router.post('/jobs', recruiterPortalController.createJob);
router.get('/pipeline/:jobId', recruiterPortalController.getPipeline);
router.post('/pipeline/:appId/stage', recruiterPortalController.updateStage);
router.get('/candidates/:id/ai-summary', recruiterPortalController.getAISummary);

export const recruiterPortalRoutes = router;
export default recruiterPortalRoutes;
