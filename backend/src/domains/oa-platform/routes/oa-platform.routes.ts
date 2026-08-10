import { Router } from 'express';
import { authenticate } from '@domains/auth/middleware/auth.middleware';
import { oaPlatformController } from '../controllers/oa-platform.controller';

const router = Router();

router.use(authenticate);

router.get('/catalog', oaPlatformController.getCatalog);
router.post('/session/start', oaPlatformController.startSession);
router.post('/session/:id/submit', oaPlatformController.submitAssessment);
router.get('/results/:id', oaPlatformController.getResult);

export const oaPlatformRoutes = router;
export default oaPlatformRoutes;
