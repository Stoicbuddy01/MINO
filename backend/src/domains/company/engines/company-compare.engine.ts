import type { CompanyKnowledgeProfile, CompanyComparison } from '../types/company.types';

// ═══════════════════════════════════════════════════════════════
// Company Comparison Engine — Side-by-Side Analysis
// ═══════════════════════════════════════════════════════════════

export class CompanyCompareEngine {
  /**
   * Compare two company profiles side-by-side
   */
  public compareCompanies(
    comp1: CompanyKnowledgeProfile,
    comp2: CompanyKnowledgeProfile
  ): CompanyComparison {
    const score1 = comp1.candidateMatch?.overallMatchScore || 88;
    const score2 = comp2.candidateMatch?.overallMatchScore || 84;

    const winnerName = score1 >= score2 ? comp1.companyName : comp2.companyName;
    const winnerDiff = Math.abs(score1 - score2);

    const winnerSummary = `${winnerName} is currently your top recommended target (${winnerDiff}% higher candidate match). ${comp1.companyName} has ${comp1.metrics.openJobsCount} open roles while ${comp2.companyName} has ${comp2.metrics.openJobsCount} active roles in the repository.`;

    return {
      company1: comp1,
      company2: comp2,
      winnerSummary,
      matchScoreComparison: { company1Score: score1, company2Score: score2 },
      hiringVelocityComparison: {
        company1Velocity: comp1.metrics.hiringVelocity,
        company2Velocity: comp2.metrics.hiringVelocity,
      },
      interviewDifficultyComparison: {
        company1Diff: 'HARD (System Design + Coding)',
        company2Diff: 'MEDIUM-HARD (Architecture + System Architecture)',
      },
      techStackComparison: {
        company1Stack: comp1.metrics.topTechnologies,
        company2Stack: comp2.metrics.topTechnologies,
      },
    };
  }
}

export const companyCompareEngine = new CompanyCompareEngine();
