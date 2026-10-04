import { Router } from 'express';
import { authenticate, optionalAuth } from '@domains/auth/middleware/auth.middleware';
import { jobsV2Controller } from '../controllers/jobs-v2.controller';

const router = Router();

router.use(optionalAuth);

router.get('/feed', jobsV2Controller.getFeed);
router.get('/home-feed', jobsV2Controller.getHomeFeed);
router.get('/dashboard/intelligence', jobsV2Controller.getDashboardIntelligence);
router.get('/suggestions', jobsV2Controller.getSuggestions);
router.get('/observability', jobsV2Controller.getObservability);
router.get('/company/:id', jobsV2Controller.getCompanyOverview);
router.get('/role/:id', jobsV2Controller.getRoleOverview);
router.get('/:id/intelligence', jobsV2Controller.getJobIntelligence);
router.get('/:id', jobsV2Controller.getJob);
// Browsing jobs is public; changing a candidate's application state is not.
router.post('/:id/save', authenticate, jobsV2Controller.saveJob);
router.post('/:id/unsave', authenticate, jobsV2Controller.unsaveJob);
router.post('/:id/apply', authenticate, jobsV2Controller.applyJob);
router.post('/:id/auto-apply', authenticate, jobsV2Controller.autoApplyJob);

export const jobsV2Routes = router;
export default jobsV2Routes;
