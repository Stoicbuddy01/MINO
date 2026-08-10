// ═══════════════════════════════════════════════════════════════
// Offer & Salary Intelligence Platform — Types & Data Models
// ═══════════════════════════════════════════════════════════════

export type OfferStatus = 'RECEIVED' | 'UNDER_REVIEW' | 'NEGOTIATING' | 'ACCEPTED' | 'DECLINED';

export interface TotalCompensation {
  baseSalary: number;
  annualBonus: number;
  signingBonus: number;
  equityAnnualValue: number;
  joiningBonus: number;
  firstYearTotalComp: number;
  annualTotalComp: number;
  estimatedMonthlyTakeHome: number;
  benefitsSummary: string[];
}

export interface OfferEntity {
  id: string;
  applicationId: string;
  companyName: string;
  roleTitle: string;
  employmentType: 'FULL_TIME' | 'CONTRACT' | 'INTERNSHIP';
  workMode: 'REMOTE' | 'HYBRID' | 'ON_SITE';
  location: string;
  compensation: TotalCompensation;
  joiningDate?: string;
  offerExpiryDate?: string;
  status: OfferStatus;
  notes?: string;
  receivedAt: string;
}

export interface OfferReadinessScore {
  overallScore: number; // 0-100
  factors: {
    companyMatch: number;
    careerGoals: number;
    learningProgress: number;
    interviewPerformance: number;
    careerHealth: number;
    roleAlignment: number;
    locationPreference: number;
  };
  whyItAligns: string;
  potentialDrawbacks: string[];
  longTermGrowthInsight: string;
  workLifeConsiderations: string;
}

export interface NegotiationGuide {
  offerId: string;
  recommendedFocusAreas: string[];
  talkingPoints: string[];
  questionsForRecruiter: string[];
  reviewChecklist: string[];
  negotiationTimelineDays: number;
}

export interface MultiOfferComparison {
  offers: Array<{
    offer: OfferEntity;
    readiness: OfferReadinessScore;
    tradeoffs: string[];
    strengths: string[];
  }>;
  recommendedWinnerId: string;
  recommendationReasoning: string;
}

export interface OfferDashboardPayload {
  activeOffers: OfferEntity[];
  topOfferReadiness?: OfferReadinessScore;
  comparisonSummary?: MultiOfferComparison;
  negotiationChecklist: string[];
  upcomingExpirationDate?: string;
  acceptanceMetrics: {
    offersReceived: number;
    offersAccepted: number;
    offersDeclined: number;
    averageDecisionDays: number;
    acceptanceRatePercentage: number;
  };
}
