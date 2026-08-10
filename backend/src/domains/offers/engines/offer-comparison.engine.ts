import type { OfferEntity, OfferReadinessScore, MultiOfferComparison } from '../types/offer.types';
import { offerReadinessEngine } from './offer-readiness.engine';
import type { CandidateContext } from '../../personalization/types/personalization.types';

// ═══════════════════════════════════════════════════════════════
// Offer Comparison Engine — Side-by-Side Multi-Offer Analysis
// ═══════════════════════════════════════════════════════════════

export class OfferComparisonEngine {
  /**
   * Compare multiple candidate offers side-by-side and highlight tradeoffs
   */
  public compareOffers(offers: OfferEntity[], context: CandidateContext): MultiOfferComparison {
    if (offers.length === 0) {
      return {
        offers: [],
        recommendedWinnerId: '',
        recommendationReasoning: 'No active offers available for comparison.',
      };
    }

    const evaluatedOffers = offers.map((offer) => {
      const readiness = offerReadinessEngine.calculateReadiness(offer, context);

      const strengths = [
        `First-Year Total Comp: $${offer.compensation.firstYearTotalComp.toLocaleString()}`,
        `Work Mode: ${offer.workMode} (${offer.location})`,
        `Readiness Score: ${readiness.overallScore}%`,
      ];

      const tradeoffs = [
        `Equity Vesting: 4-Year Schedule`,
        `Base Salary vs Signing Bonus ratio`,
      ];

      return {
        offer,
        readiness,
        strengths,
        tradeoffs,
      };
    });

    // Find recommended winner based on highest readiness score & first-year total comp
    const sorted = [...evaluatedOffers].sort((a, b) => {
      if (b.readiness.overallScore !== a.readiness.overallScore) {
        return b.readiness.overallScore - a.readiness.overallScore;
      }
      return b.offer.compensation.firstYearTotalComp - a.offer.compensation.firstYearTotalComp;
    });

    const winner = sorted[0];

    const recommendationReasoning = `We recommend accepting ${winner.offer.companyName}'s offer for ${winner.offer.roleTitle}. It achieves the highest Offer Readiness Score (${winner.readiness.overallScore}%) and delivers a First-Year Total Comp of $${winner.offer.compensation.firstYearTotalComp.toLocaleString()}.`;

    return {
      offers: evaluatedOffers,
      recommendedWinnerId: winner.offer.id,
      recommendationReasoning,
    };
  }
}

export const offerComparisonEngine = new OfferComparisonEngine();
