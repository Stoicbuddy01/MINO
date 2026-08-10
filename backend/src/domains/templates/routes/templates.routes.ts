import { Router } from 'express';
import { templatesController } from '../controllers/templates.controller';
import { authenticate } from '@domains/auth/middleware/auth.middleware';
import { asyncHandler } from '@shared/asyncHandler';

const router = Router();

// Require authentication for all templates routes
router.use(authenticate);

router.get('/', asyncHandler(templatesController.listTemplates));
router.post('/:id/preview', asyncHandler(templatesController.previewTemplate));

export default router;
