import type { IIntelligenceMetrics, ITopicWeightPrediction, IStrengthArea, ISelectedQuestion } from '../types/dsa.types';

export const SUPPORTED_DSA_TOPICS = [
  'Arrays',
  'Strings',
  'Hash Maps',
  'Sliding Window',
  'Two Pointers',
  'Stack',
  'Queue',
  'Linked List',
  'Binary Search',
  'Trees',
  'BST',
  'Heap',
  'Graphs',
  'Dynamic Programming',
  'Greedy',
  'Backtracking',
  'Trie',
  'Union Find'
];

// ─── V1 Validated Types (Preserved) ─────────────────────────────────────────────

export interface IValidatedRecommendedTopic {
  topic: string;
  priority: 'High' | 'Medium' | 'Low';
  order: number;
  rationale: string;
}

export interface IValidatedDSAResponse {
  companyName: string;
  jobTitle: string;
  recommendedTopics: IValidatedRecommendedTopic[];
}

// ─── DSA Validator ──────────────────────────────────────────────────────────────

export class DSAValidator {
  /**
   * V1 Roadmap validation (preserved).
   */
  public validate(raw: any): IValidatedDSAResponse {
    if (!raw || typeof raw !== 'object') {
      throw new Error('AI response is not a valid JSON object');
    }

    const companyName = typeof raw.companyName === 'string' && raw.companyName.trim() ? raw.companyName.trim() : 'Unknown';
    const jobTitle = typeof raw.jobTitle === 'string' && raw.jobTitle.trim() ? raw.jobTitle.trim() : 'Unknown';

    const rawTopics = Array.isArray(raw.recommendedTopics) ? raw.recommendedTopics : [];
    const recommendedTopics: IValidatedRecommendedTopic[] = [];

    rawTopics.forEach((item: any, index: number) => {
      if (!item || typeof item !== 'object') return;

      const topic = typeof item.topic === 'string' ? item.topic.trim() : '';
      // Case insensitive match to catalog
      const matchedCatalogTopic = SUPPORTED_DSA_TOPICS.find(
        (t) => t.toLowerCase() === topic.toLowerCase()
      );

      if (!matchedCatalogTopic) {
        // Skip topics not in catalog to prevent hallucination
        return;
      }

      const priority = ['High', 'Medium', 'Low'].includes(item.priority) ? item.priority : 'Medium';
      const order = typeof item.order === 'number' && !isNaN(item.order) ? item.order : index + 1;
      const rationale = typeof item.rationale === 'string' && item.rationale.trim() ? item.rationale.trim() : 'Recommended based on job requirements.';

      recommendedTopics.push({
        topic: matchedCatalogTopic,
        priority: priority as 'High' | 'Medium' | 'Low',
        order,
        rationale
      });
    });

    // If no topics matched, add a default topic (e.g. Arrays) so candidate has something
    if (recommendedTopics.length === 0) {
      recommendedTopics.push({
        topic: 'Arrays',
        priority: 'High',
        order: 1,
        rationale: 'Core algorithmic foundation.'
      });
    }

    // Sort by order
    recommendedTopics.sort((a, b) => a.order - b.order);

    return {
      companyName,
      jobTitle,
      recommendedTopics
    };
  }

  /**
   * V3.1 Intelligence Metrics validation.
   * Validates AI intelligence output: topic weights, strong/weak areas, readiness.
   */
  public validateIntelligenceMetrics(raw: any): IIntelligenceMetrics {
    if (!raw || typeof raw !== 'object') {
      throw new Error('Intelligence AI response is not a valid JSON object');
    }

    // ── Topic Weightage ──────────────────────────────────────────────────────
    const rawWeights = Array.isArray(raw.topicWeightage) ? raw.topicWeightage : [];
    const topicWeightage: ITopicWeightPrediction[] = [];

    for (const item of rawWeights) {
      if (!item || typeof item !== 'object') continue;

      const topic = typeof item.topic === 'string' ? item.topic.trim() : '';
      const matchedTopic = SUPPORTED_DSA_TOPICS.find(
        (t) => t.toLowerCase() === topic.toLowerCase()
      );
      if (!matchedTopic) continue;

      const weight = typeof item.weight === 'number' && !isNaN(item.weight)
        ? Math.max(0, Math.min(100, item.weight))
        : 0;

      const rationale = typeof item.rationale === 'string' ? item.rationale.trim() : '';

      topicWeightage.push({ topic: matchedTopic, weight, rationale });
    }

    // If no valid weights, provide default
    if (topicWeightage.length === 0) {
      topicWeightage.push(
        { topic: 'Arrays', weight: 25, rationale: 'Core algorithmic foundation.' },
        { topic: 'Strings', weight: 20, rationale: 'Common in interviews.' },
        { topic: 'Trees', weight: 15, rationale: 'Fundamental data structure.' },
        { topic: 'Dynamic Programming', weight: 15, rationale: 'Common advanced topic.' },
        { topic: 'Hash Maps', weight: 10, rationale: 'Frequently tested.' },
        { topic: 'Graphs', weight: 10, rationale: 'Important for many roles.' },
        { topic: 'Binary Search', weight: 5, rationale: 'Useful technique.' }
      );
    }

    // Normalize weights to sum to ~100
    const totalWeight = topicWeightage.reduce((sum, tw) => sum + tw.weight, 0);
    if (totalWeight > 0 && Math.abs(totalWeight - 100) > 5) {
      const scaleFactor = 100 / totalWeight;
      for (const tw of topicWeightage) {
        tw.weight = Math.round(tw.weight * scaleFactor);
      }
    }

    // Sort by weight descending
    topicWeightage.sort((a, b) => b.weight - a.weight);

    // ── Strong Areas ─────────────────────────────────────────────────────────
    const rawStrong = Array.isArray(raw.strongAreas) ? raw.strongAreas : [];
    const strongAreas: IStrengthArea[] = rawStrong
      .filter((item: any) => item && typeof item === 'object' && typeof item.topic === 'string')
      .map((item: any) => ({
        topic: item.topic.trim(),
        reason: typeof item.reason === 'string' ? item.reason.trim() : 'Based on resume analysis.'
      }));

    // ── Weak Areas ───────────────────────────────────────────────────────────
    const rawWeak = Array.isArray(raw.weakAreas) ? raw.weakAreas : [];
    const weakAreas: IStrengthArea[] = rawWeak
      .filter((item: any) => item && typeof item === 'object' && typeof item.topic === 'string')
      .map((item: any) => ({
        topic: item.topic.trim(),
        reason: typeof item.reason === 'string' ? item.reason.trim() : 'Needs additional preparation.'
      }));

    // ── Readiness Estimate ───────────────────────────────────────────────────
    let interviewReadinessEstimate = typeof raw.interviewReadinessEstimate === 'number'
      ? Math.max(0, Math.min(100, Math.round(raw.interviewReadinessEstimate)))
      : 30;

    const readinessExplanation = typeof raw.readinessExplanation === 'string'
      ? raw.readinessExplanation.trim()
      : 'Readiness estimate based on resume analysis.';

    return {
      topicWeightage,
      strongAreas,
      weakAreas,
      interviewReadinessEstimate,
      readinessExplanation
    };
  }

  /**
   * Validate that all selected questions exist in the known titles set.
   * Prevents any AI-invented questions from entering the system.
   */
  public validateSelectedQuestions(
    questions: ISelectedQuestion[],
    knownTitles: Set<string>
  ): ISelectedQuestion[] {
    const verified = questions.filter((q) => {
      if (!knownTitles.has(q.title)) {
        // This should never happen since we select from the library,
        // but guard against any bug that might introduce phantom questions
        return false;
      }
      return true;
    });

    if (verified.length !== questions.length) {
      const dropped = questions.length - verified.length;
      throw new Error(`${dropped} questions were not found in the verified DSAProblem library. This indicates a system error.`);
    }

    return verified;
  }
}

export const dsaValidator = new DSAValidator();
export default dsaValidator;
