import { Router } from 'express';
import { resumeController } from '../controllers/resume.controller';
import { authenticate } from '@domains/auth/middleware/auth.middleware';
import { upload } from '@middleware/uploadMiddleware';
import { asyncHandler } from '@shared/asyncHandler';

const router = Router();

// All resume routes require authentication
router.use(authenticate);

router.post('/', asyncHandler(resumeController.createResume));
router.post('/import', upload.single('file'), asyncHandler(resumeController.importResume));
router.get('/', asyncHandler(resumeController.listResumes));
router.get('/:id', asyncHandler(resumeController.getResume));
router.patch('/:id', asyncHandler(resumeController.updateResume));
router.delete('/:id', asyncHandler(resumeController.deleteResume));

export default router;
