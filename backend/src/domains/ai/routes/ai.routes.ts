import { Router } from 'express';
import { authenticate } from '@domains/auth/middleware/auth.middleware';
import { aiController } from '../controllers/ai.controller';

const router = Router();

// Apply auth middleware to all AI routes
router.use(authenticate);

// Route for improving a bullet point
router.post('/improve-bullet', aiController.improveBullet);

// Route for AI audit metrics report
router.get('/audit', aiController.getAuditReport);

export default router;
