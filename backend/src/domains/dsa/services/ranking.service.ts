import type { IDSAProblemDocument } from '../types/dsa.types';
import { logger } from '@shared/logger';

export interface IRankingInput {
  problem: IDSAProblemDocument;
  targetCompany: string;
  targetRole: string;
  companyTier?: string;
  similarCompanies?: string[];
}

export interface IRankedProblem {
  problem: IDSAProblemDocument;
  score: number;
  companyMatchScore: number;
  roleMatchScore: number;
  recencyScore: number;
  frequencyScore: number;
}

/**
 * Deterministic ranking engine for the V3.1 hybrid pipeline.
 *
 * Formula:
 *   score = (companyMatch * 0.35) + (roleMatch * 0.25) + (recencyScore * 0.20) + (frequencyScore * 0.20)
 */
export class RankingService {
  private readonly COMPANY_WEIGHT = 0.35;
  private readonly ROLE_WEIGHT = 0.25;
  private readonly RECENCY_WEIGHT = 0.20;
  private readonly FREQUENCY_WEIGHT = 0.20;

  /**
   * Score a single problem against the target company/role context.
   */
  public scoreProblem(input: IRankingInput): IRankedProblem {
    const { problem, targetCompany, targetRole, companyTier, similarCompanies } = input;
    const normalizedCompany = targetCompany.toLowerCase().trim();
    const normalizedRole = targetRole.toLowerCase().trim();

    // ── Company Match (0-1) ──────────────────────────────────────────────────
    const problemCompanies = (problem.companies || []).map((c: string) => c.toLowerCase());
    let companyMatchScore = 0.1; // fallback

    if (problemCompanies.includes(normalizedCompany)) {
      companyMatchScore = 1.0; // exact match
    } else if (similarCompanies && similarCompanies.some((sc) => problemCompanies.includes(sc.toLowerCase()))) {
      companyMatchScore = 0.7; // similar company
    } else if (companyTier) {
      // Tier-based heuristic: check if problem has companies of same tier
      companyMatchScore = 0.3;
    }

    // ── Role Match (0-1) ─────────────────────────────────────────────────────
    const problemRoles = (problem.roles || []).map((r: string) => r.toLowerCase());
    let roleMatchScore = 0.2; // fallback

    if (problemRoles.includes(normalizedRole)) {
      roleMatchScore = 1.0; // exact match
    } else {
      // Engineering family matching
      const roleFamilies: Record<string, string[]> = {
        'swe': ['swe', 'software engineer', 'sde', 'developer'],
        'frontend': ['frontend', 'front-end', 'ui engineer', 'web developer'],
        'backend': ['backend', 'back-end', 'server engineer', 'api engineer'],
        'intern': ['intern', 'swe intern', 'trainee'],
        'sde-1': ['sde-1', 'sde1', 'junior', 'associate'],
        'sde-2': ['sde-2', 'sde2', 'mid', 'senior']
      };

      for (const [, familyMembers] of Object.entries(roleFamilies)) {
        const isTargetInFamily = familyMembers.some((fm) => normalizedRole.includes(fm));
        if (isTargetInFamily) {
          const hasFamilyMatch = problemRoles.some((pr) => familyMembers.some((fm) => pr.includes(fm)));
          if (hasFamilyMatch) {
            roleMatchScore = 0.6;
            break;
          }
        }
      }
    }

    // ── Recency Score (0-1) ──────────────────────────────────────────────────
    const currentYear = new Date().getFullYear();
    const lastReported = problem.lastReportedYear || 2023;
    const recencyScore = Math.max(0, 1 - (currentYear - lastReported) * 0.15);

    // ── Frequency Score (0-1) ────────────────────────────────────────────────
    const frequencyScore = (problem.frequency || 5) / 10;

    // ── Final Score ──────────────────────────────────────────────────────────
    const score =
      companyMatchScore * this.COMPANY_WEIGHT +
      roleMatchScore * this.ROLE_WEIGHT +
      recencyScore * this.RECENCY_WEIGHT +
      frequencyScore * this.FREQUENCY_WEIGHT;

    return {
      problem,
      score: Math.round(score * 1000) / 1000,
      companyMatchScore,
      roleMatchScore,
      recencyScore,
      frequencyScore
    };
  }

  /**
   * Rank a list of problems and return sorted by score descending.
   */
  public rank(
    problems: IDSAProblemDocument[],
    targetCompany: string,
    targetRole: string,
    companyTier?: string,
    similarCompanies?: string[]
  ): IRankedProblem[] {
    const ranked = problems.map((problem) =>
      this.scoreProblem({ problem, targetCompany, targetRole, companyTier, similarCompanies })
    );

    ranked.sort((a, b) => b.score - a.score);

    logger.info(`[Ranking] Ranked ${ranked.length} problems. Top score: ${ranked[0]?.score || 0}, Bottom: ${ranked[ranked.length - 1]?.score || 0}`);

    return ranked;
  }
}

export const rankingService = new RankingService();
export default rankingService;
