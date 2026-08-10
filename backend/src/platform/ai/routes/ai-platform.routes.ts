import { Router } from 'express';
import { authenticate } from '@domains/auth/middleware/auth.middleware';
import { aiPlatformController } from '../controllers/ai-platform.controller';

const router = Router();

router.use(authenticate);

router.post('/chat', aiPlatformController.chat);
router.post('/agent/:id', aiPlatformController.executeAgent);
router.get('/providers', aiPlatformController.listProviders);
router.get('/tools', aiPlatformController.listTools);

export const aiPlatformRoutes = router;
export default aiPlatformRoutes;
