import { Router } from 'express';
import { authenticate } from '@domains/auth/middleware/auth.middleware';
import { onboardingControllerV2 } from '../controllers/onboarding-v2.controller';

const router = Router();

router.use(authenticate);

router.get('/status', onboardingControllerV2.getStatus);
router.post('/step', onboardingControllerV2.saveStep);
router.post('/finish', onboardingControllerV2.finish);
router.put('/settings/goals', onboardingControllerV2.updateGoal);

export const onboardingRoutesV2 = router;
export default onboardingRoutesV2;
