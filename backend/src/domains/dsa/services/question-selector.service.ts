import { UserQuestionHistory } from '../models/user-question-history.model';
import { logger } from '@shared/logger';
import { liveQuestionRetrievalService } from './live-question-retrieval.service';
import type {
  ISelectedQuestion,
  IQuestionConfidence,
  ITopicWeightPrediction,
  ConfidenceLevel
} from '../types/dsa.types';

export interface ISelectionInput {
  topicWeights: ITopicWeightPrediction[];
  targetCompany: string;
  targetRole: string;
  userId: string;
  experienceLevel?: string;
  companyTier?: string;
  similarCompanies?: string[];
  setNumber?: number;
  targetTopic?: string; // For topic practice mode
  totalQuestions?: number;
}

/**
 * Maps AI-predicted topic weights to real, verified coding problems.
 * AI NEVER generates questions — this service selects from the DSAProblem library.
 */
export class QuestionSelectorService {
  /**
   * Calculate adaptive difficulty distribution based on set number.
   *
   * Set 1-2:   5 Easy, 10 Medium, 5 Hard
   * Set 3-4:   4 Easy, 10 Medium, 6 Hard
   * Set 5-7:   3 Easy, 10 Medium, 7 Hard
   * Set 8-9:   2 Easy,  9 Medium, 9 Hard
   * Set 10+:   2 Easy,  8 Medium, 10 Hard
   */
  public getDifficultyDistribution(setNumber: number, total: number = 20): { easy: number; medium: number; hard: number } {
    if (setNumber <= 2) return { easy: 5, medium: 10, hard: 5 };
    if (setNumber <= 4) return { easy: 4, medium: 10, hard: 6 };
    if (setNumber <= 7) return { easy: 3, medium: 10, hard: 7 };
    if (setNumber <= 9) return { easy: 2, medium: 9, hard: 9 };
    return { easy: 2, medium: 8, hard: 10 };
  }

  /**
   * Select 20 verified questions from the live retrieval pipeline.
   */
  public async select(input: ISelectionInput): Promise<ISelectedQuestion[]> {
    const {
      topicWeights,
      targetCompany,
      targetRole,
      userId,
      companyTier,
      similarCompanies,
      setNumber = 1,
      targetTopic,
      totalQuestions = 20
    } = input;

    // 1. Get previously served question titles for this user+company
    const previouslyServed = await UserQuestionHistory.find({
      userId,
      company: targetCompany.toLowerCase().trim()
    }).select('questionTitle');
    const excludeTitles = new Set(previouslyServed.map((h) => h.questionTitle));

    logger.info(`[Selector] Excluding ${excludeTitles.size} previously served questions`);

    // 2. Determine which topics to query
    let topicsToQuery: string[];
    if (targetTopic) {
      // Topic practice mode — single topic
      topicsToQuery = [targetTopic];
    } else {
      // Standard/Company mode — use predicted topic weights
      topicsToQuery = topicWeights
        .filter((tw) => tw.weight > 0)
        .sort((a, b) => b.weight - a.weight)
        .map((tw) => tw.topic);
    }

    if (topicsToQuery.length === 0) {
      topicsToQuery = ['Arrays', 'Strings', 'Hash Maps', 'Trees', 'Dynamic Programming'];
    }

    let candidates = await liveQuestionRetrievalService.retrieveQuestions({
      targetCompany,
      targetRole,
      experienceLevel: input.experienceLevel,
      topicWeights,
      companyTier,
      similarCompanies,
      targetTopic,
      totalQuestions,
      excludeTitles,
      broaden: topicsToQuery.length === 0 || topicsToQuery.some((topic) => topic.toLowerCase().includes('dp'))
    });

    if (candidates.length === 0 && excludeTitles.size > 0) {
      logger.warn(`[Selector] Filtered pool for ${targetCompany} is empty. Falling back to the full catalog.`);
      candidates = await liveQuestionRetrievalService.retrieveQuestions({
        targetCompany,
        targetRole,
        experienceLevel: input.experienceLevel,
        topicWeights,
        companyTier,
        similarCompanies,
        targetTopic,
        totalQuestions,
        excludeTitles: new Set<string>(),
        broaden: topicsToQuery.length === 0 || topicsToQuery.some((topic) => topic.toLowerCase().includes('dp'))
      });
    }

    const availableCandidates = candidates.filter((c) => !excludeTitles.has(c.title));

    if (availableCandidates.length === 0) {
      logger.warn(`[Selector] Pool exhausted for ${targetCompany}. Resetting history for fresh generation.`);
      await UserQuestionHistory.deleteMany({
        userId,
        company: targetCompany.toLowerCase().trim()
      });
      return await this.selectFromPool(
        candidates,
        topicWeights,
        targetCompany,
        targetRole,
        new Set(),
        companyTier,
        similarCompanies,
        setNumber,
        targetTopic,
        totalQuestions
      );
    }

    return await this.selectFromPool(
      availableCandidates,
      topicWeights,
      targetCompany,
      targetRole,
      excludeTitles,
      companyTier,
      similarCompanies,
      setNumber,
      targetTopic,
      totalQuestions
    );
  }

  /**
   * Internal: select from a candidate pool using ranking and difficulty distribution.
   */
  private async selectFromPool(
    pool: any[],
    topicWeights: ITopicWeightPrediction[],
    targetCompany: string,
    targetRole: string,
    excludeTitles: Set<string>,
    companyTier?: string,
    similarCompanies?: string[],
    setNumber: number = 1,
    targetTopic?: string,
    totalQuestions: number = 20
  ): Promise<ISelectedQuestion[]> {
    const dist = this.getDifficultyDistribution(setNumber, totalQuestions);

    const ranked = pool
      .map((problem) => ({
        problem,
        score: this.scoreProblem(problem, targetCompany, targetRole, companyTier, similarCompanies),
        companyMatchScore: this.scoreCompanyMatch(problem, targetCompany, companyTier, similarCompanies),
        roleMatchScore: this.scoreRoleMatch(problem, targetRole)
      }))
      .sort((a, b) => {
        if (b.companyMatchScore !== a.companyMatchScore) {
          return b.companyMatchScore - a.companyMatchScore;
        }
        if (b.roleMatchScore !== a.roleMatchScore) {
          return b.roleMatchScore - a.roleMatchScore;
        }
        return b.score - a.score;
      });

    const selectedEasy = ranked.filter((entry) => entry.problem.difficulty === 'Easy').slice(0, dist.easy);
    const selectedMedium = ranked.filter((entry) => entry.problem.difficulty === 'Medium').slice(0, dist.medium);
    const selectedHard = ranked.filter((entry) => entry.problem.difficulty === 'Hard').slice(0, dist.hard);

    let selected = [...selectedEasy, ...selectedMedium, ...selectedHard];
    if (selected.length < totalQuestions) {
      const remaining = ranked.filter((entry) => !selected.some((item) => item.problem.title === entry.problem.title));
      selected = [...selected, ...remaining.slice(0, totalQuestions - selected.length)];
    }

    selected = selected.slice(0, totalQuestions);

    logger.info(`[Selector] Selected ${selected.length} questions: ${selectedEasy.length}E/${selectedMedium.length}M/${selectedHard.length}H`);

    return selected.map((entry) => {
      const confidence = this.calculateConfidence(entry.score, entry.companyMatchScore, entry.roleMatchScore);
      return {
        title: entry.problem.title,
        topic: entry.problem.topic,
        difficulty: entry.problem.difficulty,
        sourceName: entry.problem.sourceName,
        sourceUrl: entry.problem.sourceUrl,
        tags: entry.problem.tags || [],
        confidence,
        status: 'NOT_STARTED' as const
      };
    });
  }

  private scoreProblem(
    problem: any,
    targetCompany: string,
    targetRole: string,
    companyTier?: string,
    similarCompanies?: string[]
  ): number {
    const companyMatchScore = this.scoreCompanyMatch(problem, targetCompany, companyTier, similarCompanies);
    const roleMatchScore = this.scoreRoleMatch(problem, targetRole);
    const recencyScore = Math.min(1, ((problem.lastReportedYear || 2023) - 2023) / 2);
    const frequencyScore = (problem.frequency || 5) / 10;

    return companyMatchScore * 0.4 + roleMatchScore * 0.25 + recencyScore * 0.15 + frequencyScore * 0.2;
  }

  private scoreCompanyMatch(
    problem: any,
    targetCompany: string,
    companyTier?: string,
    similarCompanies?: string[]
  ): number {
    const normalizedCompany = targetCompany.toLowerCase().trim();
    const candidates = (problem.companies || []).map((company: string) => company.toLowerCase());

    if (candidates.includes(normalizedCompany)) return 1;
    if (similarCompanies?.some((company) => candidates.includes(company.toLowerCase()))) return 0.82;
    if (companyTier && candidates.some((company: string) => ['google', 'amazon', 'microsoft', 'adobe'].includes(company))) return 0.45;
    return 0.2;
  }

  private scoreRoleMatch(problem: any, targetRole: string): number {
    const normalizedRole = targetRole.toLowerCase().trim();
    const roles = (problem.roles || []).map((role: string) => role.toLowerCase());
    if (roles.some((role: string) => role === normalizedRole)) return 1;
    if (normalizedRole.includes('backend') && roles.some((role: string) => role.includes('backend'))) return 0.9;
    if (normalizedRole.includes('frontend') && roles.some((role: string) => role.includes('frontend'))) return 0.9;
    if (normalizedRole.includes('intern') && roles.some((role: string) => role.includes('intern'))) return 0.85;
    if (normalizedRole.includes('data') && roles.some((role: string) => role.includes('data'))) return 0.8;
    if (roles.some((role: string) => role.includes('sde'))) return 0.6;
    return 0.4;
  }

  /**
   * Calculate question confidence based on ranking scores.
   */
  private calculateConfidence(
    totalScore: number,
    companyMatch: number,
    roleMatch: number
  ): IQuestionConfidence {
    let level: ConfidenceLevel;
    let reason: string;

    if (companyMatch >= 0.9 && roleMatch >= 0.6) {
      level = 'High';
      reason = 'Frequently reported in this exact company and role combination.';
    } else if (companyMatch >= 0.6 || (companyMatch >= 0.3 && roleMatch >= 0.6)) {
      level = 'Medium';
      reason = 'Reported in similar companies or matching role family.';
    } else {
      level = 'Low';
      reason = 'General algorithmic relevance based on topic and difficulty patterns.';
    }

    // Refine reason with more context
    if (companyMatch >= 1.0) {
      reason = 'Directly reported in interviews at this company with strong role alignment.';
    } else if (companyMatch >= 0.7) {
      reason = 'Frequently tested at similar-tier companies with matching interview patterns.';
    }

    return { level, reason };
  }
}

export const questionSelectorService = new QuestionSelectorService();
export default questionSelectorService;
