import { Router } from 'express';
import { parserController } from '../controllers/parser.controller';
import { authenticate } from '@domains/auth/middleware/auth.middleware';
import { upload } from '@middleware/uploadMiddleware';
import { asyncHandler } from '@shared/asyncHandler';

const router = Router();

// All parser routes require authentication
router.use(authenticate);

// POST /api/parser/parse - Upload and parse resume
router.post('/parse', upload.single('resume'), asyncHandler(parserController.parseResume));

export default router;
