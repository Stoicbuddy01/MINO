import { Router } from 'express';
import { optionalAuth } from '@domains/auth/middleware/auth.middleware';
import { companyController } from '../controllers/company.controller';

const router = Router();

router.use(optionalAuth);

router.get('/', companyController.listCompanies);
router.get('/trending', companyController.getTrending);
router.get('/compare', companyController.compareCompanies);
router.get('/:id', companyController.getCompanyById);
router.get('/:id/jobs', companyController.getCompanyJobs);
router.get('/:id/insights', companyController.getCompanyById);
router.get('/:id/match', companyController.getCompanyMatch);

export const companyRoutes = router;
export default companyRoutes;
