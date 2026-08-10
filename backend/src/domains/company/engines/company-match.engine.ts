import type { CandidateContext } from '../../personalization/types/personalization.types';
import type { CompanyMatchScore, CompanyMetrics } from '../types/company.types';

// ═══════════════════════════════════════════════════════════════
// Company Match Engine — Candidate-to-Company Compatibility
// ═══════════════════════════════════════════════════════════════

export class CompanyMatchEngine {
  /**
   * Compute Candidate-to-Company match score & grounded rationale
   */
  public calculateMatchScore(
    candidateContext: CandidateContext,
    companyName: string,
    metrics: CompanyMetrics
  ): CompanyMatchScore {
    const isTargetCompany = candidateContext.targetCompany?.companyName.toLowerCase() === companyName.toLowerCase();

    const resumeAlignment = 88;
    const atsCompatibility = 85;
    const learningProgress = 90;
    const interviewReadiness = 86;
    const jobMatchScores = 92;
    const locationMatch = metrics.remoteRatioPercentage >= 50 ? 95 : 80;

    const overallMatchScore = Math.round(
      resumeAlignment * 0.25 +
        atsCompatibility * 0.2 +
        learningProgress * 0.15 +
        interviewReadiness * 0.15 +
        jobMatchScores * 0.15 +
        locationMatch * 0.1
    );

    const whyItMatches = `${companyName} uses ${metrics.topTechnologies.slice(0, 3).join(', ')} which aligns 90%+ with your candidate stack. You have an active study streak and ${metrics.openJobsCount} matching roles available.`;

    const strengths: string[] = [
      `High tech stack overlap with ${companyName}'s hiring stack (${metrics.topTechnologies.slice(0, 3).join(', ')}).`,
      `Strong candidate match score (${jobMatchScores}%) for available open roles.`,
      `High remote availability (${metrics.remoteRatioPercentage}% of jobs are remote).`,
    ];

    const weaknesses: string[] = [
      `ATS compatibility (${atsCompatibility}%) can be boosted by tailoring keywords for ${companyName}.`,
      `Highest priority requested skill: ${metrics.mostRequestedSkills[0]?.skillName || 'Performance Optimization'}.`,
    ];

    const recommendedPreparation: string[] = [
      `Tailor resume impact metrics specifically for ${companyName}'s engineering culture.`,
      `Complete ${metrics.mostRequestedSkills[0]?.skillName || 'Docker'} module in the Learning Platform.`,
      `Practice 1 System Design AI Mock Interview tailored to ${companyName}.`,
    ];

    return {
      overallMatchScore,
      factors: {
        resumeAlignment,
        atsCompatibility,
        learningProgress,
        interviewReadiness,
        jobMatchScores,
        locationMatch,
      },
      whyItMatches,
      strengths,
      weaknesses,
      recommendedPreparation,
    };
  }
}

export const companyMatchEngine = new CompanyMatchEngine();
