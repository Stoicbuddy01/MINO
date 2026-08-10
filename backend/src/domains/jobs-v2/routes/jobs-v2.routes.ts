import { Router } from 'express';
import { optionalAuth } from '@domains/auth/middleware/auth.middleware';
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
router.post('/:id/save', jobsV2Controller.saveJob);
router.post('/:id/unsave', jobsV2Controller.unsaveJob);
router.post('/:id/apply', jobsV2Controller.applyJob);
router.post('/:id/auto-apply', jobsV2Controller.autoApplyJob);

export const jobsV2Routes = router;
export default jobsV2Routes;
