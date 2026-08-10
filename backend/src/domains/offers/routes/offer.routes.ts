import { Router } from 'express';
import { optionalAuth } from '@domains/auth/middleware/auth.middleware';
import { offerController } from '../controllers/offer.controller';

const router = Router();

router.use(optionalAuth);

router.get('/', offerController.listOffers);
router.get('/dashboard', offerController.getDashboard);
router.get('/compare', offerController.compareOffers);
router.post('/', offerController.createOffer);
router.post('/negotiation', offerController.getNegotiationGuide);
router.get('/readiness/:id', offerController.getOfferReadiness);
router.get('/:id', offerController.getOfferById);
router.patch('/:id', offerController.updateOffer);

export const offerRoutes = router;
export default offerRoutes;
