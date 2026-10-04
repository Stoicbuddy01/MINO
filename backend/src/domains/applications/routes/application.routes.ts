import { Router } from 'express';
import { authenticate } from '@domains/auth/middleware/auth.middleware';
import { applicationController } from '../controllers/application.controller';

const router = Router();

// Applications are private candidate data and must never be served to guests.
router.use(authenticate);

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
