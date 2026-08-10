import { totalCompEngine } from '../engines/total-comp.engine';
import { offerReadinessEngine } from '../engines/offer-readiness.engine';
import { offerComparisonEngine } from '../engines/offer-comparison.engine';
import { negotiationAssistantEngine } from '../engines/negotiation-assistant.engine';
import { personalizationService } from '../../personalization/services/personalization.service';
import type { OfferEntity, OfferDashboardPayload, MultiOfferComparison, OfferReadinessScore, NegotiationGuide } from '../types/offer.types';
import { logger } from '@shared/logger';

const offerStore = new Map<string, OfferEntity>();

export class OfferService {
  constructor() {
    this.seedOffers();
  }

  /**
   * Get all active offers for a candidate
   */
  public async listOffers(candidateId: string): Promise<OfferEntity[]> {
    return Array.from(offerStore.values());
  }

  /**
   * Get single offer by ID
   */
  public async getOfferById(offerId: string): Promise<OfferEntity | undefined> {
    return offerStore.get(offerId);
  }

  /**
   * Create or import a new offer
   */
  public async createOffer(input: {
    applicationId?: string;
    companyName: string;
    roleTitle: string;
    employmentType?: 'FULL_TIME' | 'CONTRACT' | 'INTERNSHIP';
    workMode?: 'REMOTE' | 'HYBRID' | 'ON_SITE';
    location?: string;
    baseSalary: number;
    annualBonus?: number;
    signingBonus?: number;
    equityAnnualValue?: number;
    joiningBonus?: number;
    joiningDate?: string;
    offerExpiryDate?: string;
    notes?: string;
  }): Promise<OfferEntity> {
    const id = `offer_${Date.now()}`;
    const comp = totalCompEngine.calculateTotalComp({
      baseSalary: input.baseSalary,
      annualBonus: input.annualBonus,
      signingBonus: input.signingBonus,
      equityAnnualValue: input.equityAnnualValue,
      joiningBonus: input.joiningBonus,
    });

    const offer: OfferEntity = {
      id,
      applicationId: input.applicationId || `app_imported_${Date.now()}`,
      companyName: input.companyName,
      roleTitle: input.roleTitle,
      employmentType: input.employmentType || 'FULL_TIME',
      workMode: input.workMode || 'REMOTE',
      location: input.location || 'Remote',
      compensation: comp,
      joiningDate: input.joiningDate || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      offerExpiryDate: input.offerExpiryDate || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
      status: 'RECEIVED',
      notes: input.notes,
      receivedAt: new Date().toISOString(),
    };

    offerStore.set(id, offer);
    logger.info(`[OfferService] Created offer ${id} for ${input.companyName} (${input.roleTitle})`);
    return offer;
  }

  /**
   * Update offer status or details
   */
  public async updateOffer(offerId: string, updates: Partial<OfferEntity>): Promise<OfferEntity | undefined> {
    const existing = offerStore.get(offerId);
    if (!existing) return undefined;

    const updated = { ...existing, ...updates };
    offerStore.set(offerId, updated);
    logger.info(`[OfferService] Updated offer ${offerId} status to ${updated.status}`);
    return updated;
  }

  /**
   * Compare multiple offers side-by-side
   */
  public async compareOffers(candidateId: string): Promise<MultiOfferComparison> {
    const offers = await this.listOffers(candidateId);
    const context = await personalizationService.getCandidateContext(candidateId);
    return offerComparisonEngine.compareOffers(offers, context);
  }

  /**
   * Get Offer Readiness Score for single offer
   */
  public async getOfferReadiness(offerId: string, candidateId: string): Promise<OfferReadinessScore | undefined> {
    const offer = await this.getOfferById(offerId);
    if (!offer) return undefined;
    const context = await personalizationService.getCandidateContext(candidateId);
    return offerReadinessEngine.calculateReadiness(offer, context);
  }

  /**
   * Generate negotiation guide for an offer
   */
  public async getNegotiationGuide(offerId: string): Promise<NegotiationGuide | undefined> {
    const offer = await this.getOfferById(offerId);
    if (!offer) return undefined;
    return negotiationAssistantEngine.generateGuide(offer);
  }

  /**
   * Get full Offer Dashboard Payload
   */
  public async getDashboardPayload(candidateId: string): Promise<OfferDashboardPayload> {
    const activeOffers = await this.listOffers(candidateId);
    const context = await personalizationService.getCandidateContext(candidateId);

    const comparisonSummary = activeOffers.length > 0 ? offerComparisonEngine.compareOffers(activeOffers, context) : undefined;
    const topOffer = activeOffers[0];
    const topOfferReadiness = topOffer ? offerReadinessEngine.calculateReadiness(topOffer, context) : undefined;

    const negotiationChecklist = [
      'Review base salary & target compensation bands',
      'Formulate structured 3-point recruiter response email',
      'Confirm start date, benefits coverage, & equity vesting terms',
      'Conduct final 15-minute offer review call with hiring manager',
    ];

    const acceptanceMetrics = {
      offersReceived: activeOffers.length,
      offersAccepted: activeOffers.filter((o) => o.status === 'ACCEPTED').length,
      offersDeclined: activeOffers.filter((o) => o.status === 'DECLINED').length,
      averageDecisionDays: 4,
      acceptanceRatePercentage: activeOffers.length > 0 ? Math.round((activeOffers.filter((o) => o.status === 'ACCEPTED').length / activeOffers.length) * 100) : 0,
    };

    return {
      activeOffers,
      topOfferReadiness,
      comparisonSummary,
      negotiationChecklist,
      upcomingExpirationDate: topOffer?.offerExpiryDate,
      acceptanceMetrics,
    };
  }

  private seedOffers(): void {
    const offer1Comp = totalCompEngine.calculateTotalComp({
      baseSalary: 155000,
      annualBonus: 20000,
      signingBonus: 15000,
      equityAnnualValue: 25000,
      joiningBonus: 10000,
    });

    const offer2Comp = totalCompEngine.calculateTotalComp({
      baseSalary: 145000,
      annualBonus: 15000,
      signingBonus: 10000,
      equityAnnualValue: 20000,
      joiningBonus: 5000,
    });

    offerStore.set('offer_google_sde', {
      id: 'offer_google_sde',
      applicationId: 'app_google_101',
      companyName: 'Google',
      roleTitle: 'Software Engineer',
      employmentType: 'FULL_TIME',
      workMode: 'HYBRID',
      location: 'Mountain View, CA',
      compensation: offer1Comp,
      joiningDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      offerExpiryDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
      status: 'RECEIVED',
      notes: 'Offer received for L4 Software Engineer. Flexible start date.',
      receivedAt: new Date().toISOString(),
    });

    offerStore.set('offer_stripe_sde', {
      id: 'offer_stripe_sde',
      applicationId: 'app_stripe_102',
      companyName: 'Stripe',
      roleTitle: 'Backend Engineer',
      employmentType: 'FULL_TIME',
      workMode: 'REMOTE',
      location: 'Remote',
      compensation: offer2Comp,
      joiningDate: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000).toISOString(),
      offerExpiryDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString(),
      status: 'UNDER_REVIEW',
      notes: 'Remote Backend position on Payments Infrastructure team.',
      receivedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    });
  }
}

export const offerService = new OfferService();
