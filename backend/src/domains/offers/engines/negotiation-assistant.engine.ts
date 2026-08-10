import type { OfferEntity, NegotiationGuide } from '../types/offer.types';

// ═══════════════════════════════════════════════════════════════
// AI Negotiation Assistant Engine — Talking Points & Checklists
// ═══════════════════════════════════════════════════════════════

export class NegotiationAssistantEngine {
  /**
   * Generate negotiation guide, talking points, and recruiter questions
   */
  public generateGuide(offer: OfferEntity): NegotiationGuide {
    const company = offer.companyName;
    const role = offer.roleTitle;
    const base = offer.compensation.baseSalary;

    const talkingPoints = [
      `"Thank you so much for the offer to join ${company} as a ${role}. I am extremely excited about the team's engineering roadmap."`,
      `"Based on market compensation benchmarks for ${role} in ${offer.location} and my technical background in high-concurrency systems, I would like to explore if we can adjust the base salary to $${Math.round(base * 1.08).toLocaleString()}."`,
      `"Alternatively, if base salary flexibility is constrained by band guidelines, could we consider a signing bonus or additional equity grants to align total compensation?"`,
    ];

    const questionsForRecruiter = [
      `What is the specific performance review cycle and target timeline for promotion from ${role}?`,
      'How are annual performance bonuses calculated and what is the historical average payout percentage?',
      'Can you detail the equity vesting schedule and post-termination exercise window?',
      'What learning, conference, or certification budgets are available to engineers?',
    ];

    const reviewChecklist = [
      'Verify base salary and pay frequency in formal offer letter',
      'Confirm signing bonus payout date and repayment clawback terms',
      'Review equity grant agreement and vesting start date',
      'Confirm start date, location, and remote work policy agreement',
      'Validate healthcare coverage start date and insurance options',
    ];

    return {
      offerId: offer.id,
      recommendedFocusAreas: ['Base Salary Adjustment', 'Signing Bonus Increase', 'Equity Vesting Schedule'],
      talkingPoints,
      questionsForRecruiter,
      reviewChecklist,
      negotiationTimelineDays: 5,
    };
  }
}

export const negotiationAssistantEngine = new NegotiationAssistantEngine();
