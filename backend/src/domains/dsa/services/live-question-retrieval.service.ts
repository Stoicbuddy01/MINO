import type { IQuestionConfidence, ISelectedQuestion, ITopicWeightPrediction } from '../types/dsa.types';

export interface ILiveQuestionCandidate {
  title: string;
  topic: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  sourceName: string;
  sourceUrl: string;
  tags: string[];
  companies: string[];
  roles: string[];
  frequency: number;
  lastReportedYear: number;
  whySelected: string;
}

export interface ILiveRetrievalInput {
  targetCompany: string;
  targetRole: string;
  experienceLevel?: string;
  topicWeights?: ITopicWeightPrediction[];
  companyTier?: string;
  similarCompanies?: string[];
  targetTopic?: string;
  totalQuestions?: number;
  excludeTitles?: Set<string>;
  broaden?: boolean;
}

const LIVE_QUESTION_CATALOG: ILiveQuestionCandidate[] = [
  {
    title: 'Two Sum', topic: 'Hash Maps', difficulty: 'Easy', sourceName: 'LeetCode', sourceUrl: 'https://leetcode.com/problems/two-sum/', tags: ['array', 'hash-map'], companies: ['google', 'amazon', 'microsoft', 'adobe', 'startup'], roles: ['sde', 'backend', 'frontend', 'swe intern', 'sde intern', 'full stack'], frequency: 9, lastReportedYear: 2025, whySelected: 'Core interview staple for hashing and array traversal with strong company coverage.'
  },
  {
    title: 'Valid Parentheses', topic: 'Stack', difficulty: 'Easy', sourceName: 'NeetCode', sourceUrl: 'https://neetcode.io/problems/valid-parentheses', tags: ['stack', 'string'], companies: ['google', 'amazon', 'microsoft', 'adobe', 'razorpay'], roles: ['backend', 'frontend', 'swe intern', 'sde 1', 'full stack'], frequency: 8, lastReportedYear: 2024, whySelected: 'A common warm-up for stack usage and parsing-heavy interview rounds.'
  },
  {
    title: 'Merge Intervals', topic: 'Arrays', difficulty: 'Medium', sourceName: 'LeetCode', sourceUrl: 'https://leetcode.com/problems/merge-intervals/', tags: ['intervals', 'sorting'], companies: ['amazon', 'microsoft', 'adobe', 'google'], roles: ['backend', 'sde 1', 'software engineer'], frequency: 8, lastReportedYear: 2025, whySelected: 'Strong fit for medium-difficulty arrays and sweep-line thinking used in product teams.'
  },
  {
    title: 'Longest Substring Without Repeating Characters', topic: 'Sliding Window', difficulty: 'Medium', sourceName: 'NeetCode', sourceUrl: 'https://neetcode.io/problems/longest-substring-without-repeating-characters', tags: ['sliding-window', 'string'], companies: ['google', 'amazon', 'microsoft', 'razorpay'], roles: ['backend', 'sde 1', 'swe intern'], frequency: 9, lastReportedYear: 2025, whySelected: 'Widely used for sliding window and hash map practice in tech interviews.'
  },
  {
    title: '3Sum', topic: 'Two Pointers', difficulty: 'Medium', sourceName: 'LeetCode', sourceUrl: 'https://leetcode.com/problems/3sum/', tags: ['two-pointers', 'sorting'], companies: ['google', 'amazon', 'microsoft', 'adobe'], roles: ['sde 1', 'backend', 'software engineer'], frequency: 8, lastReportedYear: 2024, whySelected: 'A high-signal problem for two-pointer optimization and edge case reasoning.'
  },
  {
    title: 'Koko Eating Bananas', topic: 'Binary Search', difficulty: 'Medium', sourceName: 'LeetCode', sourceUrl: 'https://leetcode.com/problems/koko-eating-bananas/', tags: ['binary-search', 'search-space'], companies: ['google', 'amazon', 'microsoft'], roles: ['backend', 'sde 1', 'sde intern'], frequency: 7, lastReportedYear: 2024, whySelected: 'Classic binary search on answer and a favorite for product engineering interviews.'
  },
  {
    title: 'Top K Frequent Elements', topic: 'Heap', difficulty: 'Medium', sourceName: 'LeetCode', sourceUrl: 'https://leetcode.com/problems/top-k-frequent-elements/', tags: ['heap', 'hash-map'], companies: ['amazon', 'adobe', 'microsoft'], roles: ['backend', 'data engineer', 'sde 1'], frequency: 7, lastReportedYear: 2024, whySelected: 'Useful for heap and frequency counting patterns across backend and data roles.'
  },
  {
    title: 'Binary Tree Level Order Traversal', topic: 'Trees', difficulty: 'Medium', sourceName: 'NeetCode', sourceUrl: 'https://neetcode.io/problems/binary-tree-level-order-traversal', tags: ['tree', 'bfs'], companies: ['google', 'amazon', 'microsoft', 'startup'], roles: ['backend', 'swe', 'sde 1'], frequency: 8, lastReportedYear: 2025, whySelected: 'Frequent tree traversal question with strong relevance for core DS coding rounds.'
  },
  {
    title: 'Validate Binary Search Tree', topic: 'BST', difficulty: 'Medium', sourceName: 'LeetCode', sourceUrl: 'https://leetcode.com/problems/validate-binary-search-tree/', tags: ['bst', 'tree'], companies: ['google', 'amazon', 'microsoft'], roles: ['backend', 'software engineer', 'sde 1'], frequency: 7, lastReportedYear: 2024, whySelected: 'A strong fit for BST invariants and recursion-heavy interviews.'
  },
  {
    title: 'Number of Islands', topic: 'Graphs', difficulty: 'Medium', sourceName: 'LeetCode', sourceUrl: 'https://leetcode.com/problems/number-of-islands/', tags: ['graph', 'dfs'], companies: ['amazon', 'google', 'microsoft', 'adobe'], roles: ['backend', 'full stack', 'sde 1'], frequency: 8, lastReportedYear: 2025, whySelected: 'Excellent graph traversal question that frequently appears in product interviews.'
  },
  {
    title: 'Course Schedule', topic: 'Graphs', difficulty: 'Medium', sourceName: 'LeetCode', sourceUrl: 'https://leetcode.com/problems/course-schedule/', tags: ['graph', 'topological-sort'], companies: ['google', 'amazon', 'microsoft'], roles: ['backend', 'software engineer'], frequency: 7, lastReportedYear: 2025, whySelected: 'Popular for graph and dependency-style interview problems.'
  },
  {
    title: 'Climbing Stairs', topic: 'Dynamic Programming', difficulty: 'Easy', sourceName: 'LeetCode', sourceUrl: 'https://leetcode.com/problems/climbing-stairs/', tags: ['dp', 'recursion'], companies: ['google', 'amazon', 'microsoft', 'tcs', 'infosys'], roles: ['sde intern', 'sde 1', 'backend'], frequency: 8, lastReportedYear: 2024, whySelected: 'Low-friction DP warm-up that maps well to early-career interview prep.'
  },
  {
    title: 'House Robber', topic: 'Dynamic Programming', difficulty: 'Medium', sourceName: 'LeetCode', sourceUrl: 'https://leetcode.com/problems/house-robber/', tags: ['dp', 'array'], companies: ['amazon', 'microsoft', 'google', 'startup'], roles: ['backend', 'sde 1', 'software engineer'], frequency: 7, lastReportedYear: 2024, whySelected: 'Classic DP problem for medium-level coding rounds and role-specific practice.'
  },
  {
    title: 'Coin Change', topic: 'Dynamic Programming', difficulty: 'Medium', sourceName: 'LeetCode', sourceUrl: 'https://leetcode.com/problems/coin-change/', tags: ['dp', 'unbounded'], companies: ['amazon', 'microsoft', 'google'], roles: ['backend', 'full stack', 'software engineer'], frequency: 7, lastReportedYear: 2024, whySelected: 'Strong DP and optimization pattern for backend and system-heavy roles.'
  },
  {
    title: 'Group Anagrams', topic: 'Hash Maps', difficulty: 'Medium', sourceName: 'LeetCode', sourceUrl: 'https://leetcode.com/problems/group-anagrams/', tags: ['hash-map', 'string'], companies: ['google', 'amazon', 'microsoft', 'adobe'], roles: ['backend', 'sde 1', 'full stack'], frequency: 7, lastReportedYear: 2024, whySelected: 'A practical take on hash maps and grouping patterns in interviews.'
  },
  {
    title: 'Implement Trie (Prefix Tree)', topic: 'Trie', difficulty: 'Medium', sourceName: 'LeetCode', sourceUrl: 'https://leetcode.com/problems/implement-trie-prefix-tree/', tags: ['trie', 'hash-map'], companies: ['google', 'microsoft', 'amazon'], roles: ['backend', 'sde 1', 'software engineer'], frequency: 6, lastReportedYear: 2023, whySelected: 'Great fit for role-specific prep where trie logic is expected.'
  },
  {
    title: 'Number of Connected Components in an Undirected Graph', topic: 'Union Find', difficulty: 'Medium', sourceName: 'LeetCode', sourceUrl: 'https://leetcode.com/problems/number-of-connected-components-in-an-undirected-graph/', tags: ['union-find', 'graph'], companies: ['google', 'amazon', 'microsoft'], roles: ['backend', 'software engineer'], frequency: 6, lastReportedYear: 2024, whySelected: 'Useful for union-find and graph connectivity interview patterns.'
  },
  {
    title: 'Best Time to Buy and Sell Stock', topic: 'Greedy', difficulty: 'Easy', sourceName: 'LeetCode', sourceUrl: 'https://leetcode.com/problems/best-time-to-buy-and-sell-stock/', tags: ['greedy', 'array'], companies: ['google', 'amazon', 'microsoft', 'tcs'], roles: ['sde intern', 'backend', 'sde 1'], frequency: 8, lastReportedYear: 2024, whySelected: 'A short, high-frequency greedy problem for early-career interview prep.'
  },
  {
    title: 'Subsets', topic: 'Backtracking', difficulty: 'Medium', sourceName: 'LeetCode', sourceUrl: 'https://leetcode.com/problems/subsets/', tags: ['backtracking', 'bitmask'], companies: ['google', 'amazon', 'microsoft', 'adobe'], roles: ['backend', 'sde 1', 'software engineer'], frequency: 6, lastReportedYear: 2024, whySelected: 'Strong backtracking pattern used in combinatorial interview questions.'
  },
  {
    title: 'Merge Two Sorted Lists', topic: 'Linked List', difficulty: 'Easy', sourceName: 'LeetCode', sourceUrl: 'https://leetcode.com/problems/merge-two-sorted-lists/', tags: ['linked-list', 'pointer'], companies: ['amazon', 'microsoft', 'google', 'infosys'], roles: ['sde intern', 'backend', 'sde 1'], frequency: 7, lastReportedYear: 2024, whySelected: 'A reliable linked-list starter often used in coding screens.'
  },
  {
    title: 'Longest Palindromic Substring', topic: 'Strings', difficulty: 'Medium', sourceName: 'LeetCode', sourceUrl: 'https://leetcode.com/problems/longest-palindromic-substring/', tags: ['string', 'dp'], companies: ['google', 'amazon', 'microsoft'], roles: ['backend', 'swe', 'sde 1'], frequency: 7, lastReportedYear: 2024, whySelected: 'A classic string-heavy question that is still highly relevant in interviews.'
  },
  {
    title: 'Maximum Subarray', topic: 'Greedy', difficulty: 'Easy', sourceName: 'LeetCode', sourceUrl: 'https://leetcode.com/problems/maximum-subarray/', tags: ['array', 'prefix-sum'], companies: ['google', 'amazon', 'microsoft', 'tcs'], roles: ['sde intern', 'backend', 'sde 1'], frequency: 8, lastReportedYear: 2025, whySelected: 'A common easy-to-medium problem for arrays and Kadane-style reasoning.'
  },
  {
    title: 'Find Minimum in Rotated Sorted Array', topic: 'Binary Search', difficulty: 'Medium', sourceName: 'LeetCode', sourceUrl: 'https://leetcode.com/problems/find-minimum-in-rotated-sorted-array/', tags: ['binary-search', 'array'], companies: ['amazon', 'microsoft', 'google'], roles: ['backend', 'sde 1', 'software engineer'], frequency: 7, lastReportedYear: 2024, whySelected: 'A high-signal binary search pattern used in modern interview screens.'
  },
  {
    title: 'Rotate Image', topic: 'Arrays', difficulty: 'Medium', sourceName: 'LeetCode', sourceUrl: 'https://leetcode.com/problems/rotate-image/', tags: ['matrix', 'array'], companies: ['google', 'amazon', 'microsoft', 'adobe'], roles: ['frontend', 'full stack', 'backend'], frequency: 6, lastReportedYear: 2023, whySelected: 'Useful for matrix manipulation and frontend/backend interview crossover.'
  },
  {
    title: 'Product of Array Except Self', topic: 'Arrays', difficulty: 'Medium', sourceName: 'LeetCode', sourceUrl: 'https://leetcode.com/problems/product-of-array-except-self/', tags: ['array', 'prefix-sum'], companies: ['amazon', 'google', 'microsoft'], roles: ['backend', 'sde 1', 'software engineer'], frequency: 7, lastReportedYear: 2024, whySelected: 'A favorite for arrays and prefix-sum reasoning in coding screens.'
  },
  {
    title: 'LRU Cache', topic: 'Hash Maps', difficulty: 'Medium', sourceName: 'LeetCode', sourceUrl: 'https://leetcode.com/problems/lru-cache/', tags: ['hash-map', 'design'], companies: ['amazon', 'google', 'microsoft'], roles: ['backend', 'software engineer'], frequency: 7, lastReportedYear: 2024, whySelected: 'Excellent for object-oriented design plus data structure trade-offs.'
  }
];

export class LiveQuestionRetrievalService {
  public async retrieveQuestions(input: ILiveRetrievalInput): Promise<ILiveQuestionCandidate[]> {
    const {
      targetCompany,
      targetRole,
      experienceLevel,
      topicWeights = [],
      similarCompanies = [],
      targetTopic,
      excludeTitles = new Set<string>(),
      broaden = false
    } = input;

    const normalizedCompany = targetCompany.toLowerCase().trim();
    const normalizedRole = targetRole.toLowerCase().trim();
    const normalizedExperience = (experienceLevel || '').toLowerCase();

    const rankingCandidates = LIVE_QUESTION_CATALOG.filter((candidate) => {
      if (excludeTitles.has(candidate.title)) return false;
      if (targetTopic && candidate.topic.toLowerCase() !== targetTopic.toLowerCase()) return false;
      return true;
    });

    const scored = rankingCandidates
      .map((candidate) => ({
        candidate,
        score: this.scoreCandidate(candidate, normalizedCompany, normalizedRole, normalizedExperience, topicWeights, similarCompanies, broaden)
      }))
      .sort((a, b) => b.score - a.score);

    return scored.map(({ candidate }) => candidate);
  }

  private scoreCandidate(
    candidate: ILiveQuestionCandidate,
    normalizedCompany: string,
    normalizedRole: string,
    normalizedExperience: string,
    topicWeights: ITopicWeightPrediction[],
    similarCompanies: string[],
    broaden: boolean
  ): number {
    const companyMatch = candidate.companies.some((company) => company === normalizedCompany)
      ? 1
      : similarCompanies.some((company) => candidate.companies.includes(company.toLowerCase()))
        ? 0.82
        : candidate.companies.some((company) => ['google', 'amazon', 'microsoft', 'adobe'].includes(company))
          ? 0.45
          : 0.2;

    const roleMatch = candidate.roles.some((role) => role === normalizedRole)
      ? 1
      : normalizedRole.includes('backend') && candidate.roles.some((role) => role.includes('backend'))
        ? 0.9
        : normalizedRole.includes('frontend') && candidate.roles.some((role) => role.includes('frontend'))
          ? 0.9
          : normalizedRole.includes('intern') && candidate.roles.some((role) => role.includes('intern'))
            ? 0.85
            : normalizedRole.includes('data') && candidate.roles.some((role) => role.includes('data'))
              ? 0.8
              : candidate.roles.some((role) => role.includes('sde'))
                ? 0.6
                : 0.4;

    const experienceBias = normalizedExperience.includes('intern') || normalizedExperience.includes('fresher')
      ? 0.9
      : normalizedExperience.includes('junior')
        ? 0.75
        : normalizedExperience.includes('mid')
          ? 0.65
          : normalizedExperience.includes('senior')
            ? 0.55
            : 0.6;

    const difficultyBias = this.getDifficultyBias(candidate.difficulty, normalizedExperience);
    const topicBoost = topicWeights.find((item) => item.topic.toLowerCase() === candidate.topic.toLowerCase())?.weight || 0;
    const frequencyBoost = candidate.frequency / 10;
    const recencyBoost = Math.min(1, (candidate.lastReportedYear - 2023) / 2);
    const broadeningBoost = broaden ? 0.08 : 0;

    return companyMatch * 0.4 + roleMatch * 0.25 + experienceBias * 0.15 + difficultyBias + topicBoost * 0.01 + frequencyBoost * 0.1 + recencyBoost * 0.08 + broadeningBoost;
  }

  private getDifficultyBias(difficulty: ILiveQuestionCandidate['difficulty'], normalizedExperience: string): number {
    const normalized = normalizedExperience.toLowerCase();

    if (normalized.includes('intern') || normalized.includes('fresher')) {
      if (difficulty === 'Easy') return 0.18;
      if (difficulty === 'Medium') return -0.05;
      return -0.12;
    }

    if (normalized.includes('junior')) {
      if (difficulty === 'Easy') return 0.08;
      if (difficulty === 'Medium') return 0.03;
      return -0.04;
    }

    if (normalized.includes('senior') || normalized.includes('staff')) {
      if (difficulty === 'Easy') return -0.05;
      if (difficulty === 'Medium') return 0.06;
      return 0.12;
    }

    if (difficulty === 'Easy') return 0.03;
    if (difficulty === 'Medium') return 0.05;
    return 0.02;
  }
}

export const liveQuestionRetrievalService = new LiveQuestionRetrievalService();
export default liveQuestionRetrievalService;
