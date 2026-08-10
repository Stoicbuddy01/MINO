import type {
  PieProfile,
  PieReadinessBreakdown,
  PieCompanyReadiness,
  PieRoleReadiness,
} from '../types/pie.types';
import { COMPANY_CATALOG } from '../catalogs/companies.catalog';
import { ROLE_CATALOG } from '../catalogs/roles.catalog';

export class ReadinessEngine {
  /**
   * Calculate overall & dimension readiness scores (0 - 100)
   */
  public calculateBreakdown(profile: PieProfile): PieReadinessBreakdown {
    const resumeScore = profile.resumeIntelligence?.atsScore ?? profile.resumeIntelligence?.resumeScore ?? 70;
    const skillScore = profile.skillGraph.length > 0
      ? Math.round(
          profile.skillGraph.reduce((acc, s) => acc + s.strengthScore, 0) / profile.skillGraph.length
        )
      : 60;
    const projectScore = 75; // Baseline weighted score
    const dsaScore = 65;
    const interviewScore = 70;
    const oaScore = 68;
    const communicationScore = 75;
    const experienceScore = 70;
    const careerGapScore = profile.careerGapPriorities.length > 0 ? 60 : 85;

    // Weighted Overall Formula
    const overall = Math.round(
      resumeScore * 0.2 +
        skillScore * 0.2 +
        dsaScore * 0.2 +
        interviewScore * 0.15 +
        projectScore * 0.15 +
        careerGapScore * 0.1
    );

    return {
      resume: resumeScore,
      projects: projectScore,
      skills: skillScore,
      dsa: dsaScore,
      interview: interviewScore,
      oa: oaScore,
      communication: communicationScore,
      experience: experienceScore,
      careerGap: careerGapScore,
      overall,
    };
  }

  /**
   * Recalculate company readiness match scores
   */
  public calculateCompanyReadiness(profile: PieProfile): PieCompanyReadiness[] {
    const readiness = this.calculateBreakdown(profile);
    const candidateSkills = new Set(profile.skillGraph.map((s) => s.name.toLowerCase()));

    return Object.values(COMPANY_CATALOG).map((company) => {
      const matchCount = company.preferredSkills.filter((s) =>
        candidateSkills.has(s.toLowerCase())
      ).length;
      const skillMatchRatio = company.preferredSkills.length > 0
        ? matchCount / company.preferredSkills.length
        : 0.5;

      const companyOverall = Math.round(
        readiness.overall * 0.6 + skillMatchRatio * 40
      );

      return {
        company: company.name,
        overall: companyOverall,
        resume: readiness.resume,
        projects: readiness.projects,
        skills: Math.round(skillMatchRatio * 100),
        dsa: Math.round(readiness.dsa * (company.tier === 'tier1_tech' ? 0.9 : 1.1)),
        interview: readiness.interview,
        oa: Math.round(readiness.oa * (company.difficultyRating > 8 ? 0.85 : 1.0)),
      };
    });
  }

  /**
   * Recalculate target role readiness match scores
   */
  public calculateRoleReadiness(profile: PieProfile): PieRoleReadiness[] {
    const candidateSkills = new Set(profile.skillGraph.map((s) => s.name.toLowerCase()));

    return Object.values(ROLE_CATALOG).map((role) => {
      const missingSkills = role.requiredSkills.filter(
        (s) => !candidateSkills.has(s.toLowerCase())
      );
      const matchedCount = role.requiredSkills.length - missingSkills.length;
      const matchRatio = role.requiredSkills.length > 0
        ? matchedCount / role.requiredSkills.length
        : 0.5;

      return {
        role: role.name,
        overall: Math.round(matchRatio * 100),
        requiredSkills: role.requiredSkills,
        missingSkills,
      };
    });
  }
}

export const readinessEngine = new ReadinessEngine();
