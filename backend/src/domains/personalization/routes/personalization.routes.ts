import { Router } from 'express';
import { authenticate } from '@domains/auth/middleware/auth.middleware';
import { personalizationController } from '../controllers/personalization.controller';

const router = Router();

router.use(authenticate);

router.get('/context', personalizationController.getContext);
router.put('/context', personalizationController.updateContext);
router.get('/dashboard', personalizationController.getDashboard);
router.post('/recalculate', personalizationController.recalculate);

export const personalizationRoutes = router;
export default personalizationRoutes;
