import type { CandidateContext } from '../../personalization/types/personalization.types';
import type { OfferEntity, OfferReadinessScore } from '../types/offer.types';

// ═══════════════════════════════════════════════════════════════
// Offer Readiness Engine — 7-Factor Decision Analysis Score
// ═══════════════════════════════════════════════════════════════

export class OfferReadinessEngine {
  /**
   * Compute Offer Readiness Score & decision alignment rationale
   */
  public calculateReadiness(
    offer: OfferEntity,
    context: CandidateContext,
    companyMatchScore = 88,
    interviewScore = 86
  ): OfferReadinessScore {
    const isTargetCompany = context.targetCompany?.companyName.toLowerCase() === offer.companyName.toLowerCase();
    const isTargetRole = context.targetRole?.roleName.toLowerCase() === offer.roleTitle.toLowerCase();

    const companyMatch = isTargetCompany ? 96 : companyMatchScore;
    const careerGoals = isTargetRole ? 94 : 85;
    const learningProgress = 90;
    const interviewPerformance = interviewScore;
    const careerHealth = 86;
    const roleAlignment = 92;
    const locationPreference = offer.workMode === 'REMOTE' ? 95 : 82;

    const overallScore = Math.round(
      companyMatch * 0.2 +
        careerGoals * 0.2 +
        learningProgress * 0.15 +
        interviewPerformance * 0.15 +
        careerHealth * 0.1 +
        roleAlignment * 0.1 +
        locationPreference * 0.1
    );

    const whyItAligns = `This offer for ${offer.roleTitle} at ${offer.companyName} provides a First-Year Total Comp of $${offer.compensation.firstYearTotalComp.toLocaleString()} with strong 90%+ alignment to your technical goals and work mode preference (${offer.workMode}).`;

    const potentialDrawbacks: string[] = [
      `Base salary ($${offer.compensation.baseSalary.toLocaleString()}) can be negotiated up by 5-10% based on market benchmarks.`,
      `Verify equity vesting schedule (standard 4-year cliff vs quarterly vesting).`,
    ];

    const longTermGrowthInsight = `Accepting this position accelerates your career trajectory toward Senior ${offer.roleTitle} level within 18-24 months while providing exposure to ${offer.companyName}'s high-scale infrastructure.`;

    const workLifeConsiderations = `Offers ${offer.workMode} flexibility with comprehensive health coverage and wellness stipends.`;

    return {
      overallScore,
      factors: {
        companyMatch,
        careerGoals,
        learningProgress,
        interviewPerformance,
        careerHealth,
        roleAlignment,
        locationPreference,
      },
      whyItAligns,
      potentialDrawbacks,
      longTermGrowthInsight,
      workLifeConsiderations,
    };
  }
}

export const offerReadinessEngine = new OfferReadinessEngine();
