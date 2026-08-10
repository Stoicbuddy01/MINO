import { Response } from 'express';
import { AuthRequest } from '@domains/auth/middleware/auth.middleware';
import { offerService } from '../services/offer.service';
import { sendSuccess, sendError } from '@shared/apiResponse';

export const offerController = {
  /**
   * GET /api/offers
   */
  async listOffers(req: AuthRequest, res: Response): Promise<any> {
    try {
      const userId = req.user?.userId || 'default_candidate';
      const offers = await offerService.listOffers(userId);
      return sendSuccess(res, offers, 200, 'Candidate offers list retrieved');
    } catch (err: any) {
      return sendError(res, 'INTERNAL_ERROR', err.message, 500);
    }
  },

  /**
   * GET /api/offers/dashboard
   */
  async getDashboard(req: AuthRequest, res: Response): Promise<any> {
    try {
      const userId = req.user?.userId || 'default_candidate';
      const dashboard = await offerService.getDashboardPayload(userId);
      return sendSuccess(res, dashboard, 200, 'Offer Dashboard payload retrieved');
    } catch (err: any) {
      return sendError(res, 'INTERNAL_ERROR', err.message, 500);
    }
  },

  /**
   * GET /api/offers/compare
   */
  async compareOffers(req: AuthRequest, res: Response): Promise<any> {
    try {
      const userId = req.user?.userId || 'default_candidate';
      const comparison = await offerService.compareOffers(userId);
      return sendSuccess(res, comparison, 200, 'Multi-Offer comparison retrieved');
    } catch (err: any) {
      return sendError(res, 'INTERNAL_ERROR', err.message, 500);
    }
  },

  /**
   * GET /api/offers/:id
   */
  async getOfferById(req: AuthRequest, res: Response): Promise<any> {
    try {
      const offerId = req.params.id as string;
      const offer = await offerService.getOfferById(offerId);
      if (!offer) {
        return sendError(res, 'NOT_FOUND', `Offer with ID ${offerId} not found`, 404);
      }
      return sendSuccess(res, offer, 200, 'Offer detail retrieved');
    } catch (err: any) {
      return sendError(res, 'INTERNAL_ERROR', err.message, 500);
    }
  },

  /**
   * POST /api/offers
   */
  async createOffer(req: AuthRequest, res: Response): Promise<any> {
    try {
      const newOffer = await offerService.createOffer(req.body);
      return sendSuccess(res, newOffer, 201, 'New offer created successfully');
    } catch (err: any) {
      return sendError(res, 'INTERNAL_ERROR', err.message, 500);
    }
  },

  /**
   * PATCH /api/offers/:id
   */
  async updateOffer(req: AuthRequest, res: Response): Promise<any> {
    try {
      const offerId = req.params.id as string;
      const updated = await offerService.updateOffer(offerId, req.body);
      if (!updated) {
        return sendError(res, 'NOT_FOUND', `Offer with ID ${offerId} not found`, 404);
      }
      return sendSuccess(res, updated, 200, 'Offer updated successfully');
    } catch (err: any) {
      return sendError(res, 'INTERNAL_ERROR', err.message, 500);
    }
  },

  /**
   * GET /api/offers/readiness/:id
   */
  async getOfferReadiness(req: AuthRequest, res: Response): Promise<any> {
    try {
      const userId = req.user?.userId || 'default_candidate';
      const offerId = req.params.id as string;
      const readiness = await offerService.getOfferReadiness(offerId, userId);
      if (!readiness) {
        return sendError(res, 'NOT_FOUND', `Offer with ID ${offerId} not found`, 404);
      }
      return sendSuccess(res, readiness, 200, 'Offer readiness score retrieved');
    } catch (err: any) {
      return sendError(res, 'INTERNAL_ERROR', err.message, 500);
    }
  },

  /**
   * POST /api/offers/negotiation
   */
  async getNegotiationGuide(req: AuthRequest, res: Response): Promise<any> {
    try {
      const offerId = req.body.offerId as string;
      if (!offerId) {
        return sendError(res, 'BAD_REQUEST', 'Missing offerId parameter', 400);
      }
      const guide = await offerService.getNegotiationGuide(offerId);
      if (!guide) {
        return sendError(res, 'NOT_FOUND', `Offer with ID ${offerId} not found`, 404);
      }
      return sendSuccess(res, guide, 200, 'Negotiation guide generated');
    } catch (err: any) {
      return sendError(res, 'INTERNAL_ERROR', err.message, 500);
    }
  },
};
