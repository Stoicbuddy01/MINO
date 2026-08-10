import { Router } from 'express';
import { authController } from '../controllers/auth.controller';
import { optionalAuth } from '../middleware/auth.middleware';
import { asyncHandler } from '@shared/asyncHandler';

const router = Router();

// Auth routes
router.get('/google', asyncHandler(authController.googleLogin));
router.get('/google/callback', asyncHandler(authController.googleCallback));
router.get('/me', optionalAuth, asyncHandler(authController.getMe));
router.post('/demo-login', asyncHandler(authController.demoLogin));
router.post('/logout', optionalAuth, asyncHandler(authController.logout));

export default router;
