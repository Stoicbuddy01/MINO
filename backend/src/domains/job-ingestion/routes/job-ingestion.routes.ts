import { Router } from 'express';
import { authenticate } from '@domains/auth/middleware/auth.middleware';
import { jobIngestionController } from '../controllers/job-ingestion.controller';

const router = Router();

router.use(authenticate);

router.get('/providers', jobIngestionController.getProviders);
router.post('/providers/:id/sync', jobIngestionController.syncProvider);
router.get('/stats', jobIngestionController.getStats);
router.get('/logs', jobIngestionController.getLogs);

export const jobIngestionRoutes = router;
export default jobIngestionRoutes;
