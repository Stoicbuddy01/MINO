import { Router } from 'express';
import { exportController } from '../controllers/export.controller';
import { authenticate } from '@domains/auth/middleware/auth.middleware';
import { asyncHandler } from '@shared/asyncHandler';

const router = Router();

// All export routes require authentication
router.use(authenticate);

router.post('/pdf', asyncHandler(exportController.exportPdf));

export default router;
