import { Router } from 'express';
import { optionalAuth } from '@domains/auth/middleware/auth.middleware';
import { applicationController } from '../controllers/application.controller';

const router = Router();

router.use(optionalAuth);

// Workspace & Dashboard Endpoints
router.get('/workspace', applicationController.getWorkspace);
router.get('/dashboard', applicationController.getDashboard);

// List & Detail Endpoints
router.get('/', applicationController.getApplications);
router.get('/:id', applicationController.getApplicationDetails);

// Status Transition & Actions
router.patch('/:id/status', applicationController.transitionStatus);
router.patch('/:id/state', applicationController.transitionStatus); // backwards compatibility shim
router.post('/:id/note', applicationController.addNote);
router.post('/:id/task', applicationController.addTaskOrToggle);

export const applicationRoutes = router;
export default applicationRoutes;
