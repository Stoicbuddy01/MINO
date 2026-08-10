import 'dotenv/config';
import { connectDB, disconnectDB } from '../../../database/connection';
import { CompanyRoleProfile } from '../models/company-role-profile.model';
import { logger } from '../../../shared/logger';

const COMPANY_ROLE_PROFILES = [
  // ─── Google ──────────────────────────────────────────────────────────────────
  {
    companyName: 'google',
    roleName: 'frontend engineer',
    topicWeights: { 'Arrays': 20, 'Strings': 18, 'Hash Maps': 15, 'Trees': 12, 'Dynamic Programming': 10, 'Stack': 8, 'Two Pointers': 7, 'Sliding Window': 5, 'Graphs': 3, 'Binary Search': 2 },
    difficultyBias: { easy: 20, medium: 50, hard: 30 },
    frequentlyTestedConcepts: ['DOM traversal patterns', 'String manipulation', 'Tree traversal', 'Hash map lookups', 'Sliding window text processing'],
    interviewRoundPreferences: ['Phone Screen (Coding)', 'Onsite Coding (2)', 'Frontend System Design', 'Googleyness']
  },
  {
    companyName: 'google',
    roleName: 'backend engineer',
    topicWeights: { 'Graphs': 22, 'Dynamic Programming': 20, 'Trees': 12, 'Binary Search': 10, 'Hash Maps': 8, 'Trie': 7, 'Arrays': 6, 'Heap': 5, 'Union Find': 4, 'Backtracking': 3, 'Greedy': 3 },
    difficultyBias: { easy: 10, medium: 50, hard: 40 },
    frequentlyTestedConcepts: ['Graph traversal (BFS/DFS)', 'Shortest path algorithms', 'Dynamic programming optimization', 'Trie operations', 'Binary search on answer'],
    interviewRoundPreferences: ['Phone Screen (Coding)', 'Onsite Coding (3)', 'System Design', 'Googleyness']
  },
  {
    companyName: 'google',
    roleName: 'swe intern',
    topicWeights: { 'Arrays': 22, 'Strings': 18, 'Hash Maps': 15, 'Two Pointers': 10, 'Binary Search': 10, 'Trees': 8, 'Linked List': 5, 'Stack': 5, 'Sliding Window': 4, 'Graphs': 3 },
    difficultyBias: { easy: 30, medium: 55, hard: 15 },
    frequentlyTestedConcepts: ['Array manipulation', 'String processing', 'Hash table design', 'Two pointer technique', 'Basic tree traversal'],
    interviewRoundPreferences: ['Phone Screen (Coding)', 'Onsite Coding (2)']
  },

  // ─── Amazon ──────────────────────────────────────────────────────────────────
  {
    companyName: 'amazon',
    roleName: 'sde-1',
    topicWeights: { 'Arrays': 20, 'Trees': 15, 'Linked List': 12, 'Hash Maps': 10, 'Dynamic Programming': 10, 'Greedy': 8, 'Binary Search': 7, 'Stack': 6, 'Queue': 5, 'Graphs': 4, 'Strings': 3 },
    difficultyBias: { easy: 25, medium: 55, hard: 20 },
    frequentlyTestedConcepts: ['Array sorting and searching', 'BST operations', 'Linked list manipulation', 'Greedy interval problems', 'BFS/DFS on matrices'],
    interviewRoundPreferences: ['Online Assessment (2 problems)', 'Phone Screen', 'Onsite Loop (4 rounds)', 'Bar Raiser']
  },
  {
    companyName: 'amazon',
    roleName: 'sde-2',
    topicWeights: { 'Dynamic Programming': 18, 'Graphs': 15, 'Trees': 14, 'Arrays': 10, 'Binary Search': 10, 'Greedy': 8, 'Hash Maps': 7, 'Heap': 5, 'Stack': 5, 'Trie': 4, 'Backtracking': 4 },
    difficultyBias: { easy: 10, medium: 50, hard: 40 },
    frequentlyTestedConcepts: ['Advanced DP (2D, interval)', 'Graph algorithms (topological sort)', 'Tree serialization', 'Binary search on answer space', 'Priority queue applications'],
    interviewRoundPreferences: ['Phone Screen', 'Onsite Loop (5 rounds)', 'System Design', 'Bar Raiser']
  },
  {
    companyName: 'amazon',
    roleName: 'swe intern',
    topicWeights: { 'Arrays': 25, 'Strings': 18, 'Hash Maps': 15, 'Linked List': 10, 'Trees': 10, 'Two Pointers': 8, 'Binary Search': 6, 'Stack': 4, 'Queue': 4 },
    difficultyBias: { easy: 35, medium: 50, hard: 15 },
    frequentlyTestedConcepts: ['Array fundamentals', 'String pattern matching', 'Hash map frequency counting', 'Linked list basics', 'Binary tree traversal'],
    interviewRoundPreferences: ['Online Assessment (3 problems)', 'Virtual Interview (1-2 rounds)']
  },

  // ─── Microsoft ───────────────────────────────────────────────────────────────
  {
    companyName: 'microsoft',
    roleName: 'swe intern',
    topicWeights: { 'Arrays': 22, 'Strings': 18, 'Linked List': 12, 'Trees': 10, 'Binary Search': 10, 'Hash Maps': 8, 'Stack': 6, 'Two Pointers': 6, 'Queue': 4, 'Dynamic Programming': 4 },
    difficultyBias: { easy: 35, medium: 50, hard: 15 },
    frequentlyTestedConcepts: ['Array manipulation', 'String operations', 'Linked list reversal', 'Tree traversal (inorder, preorder)', 'Binary search variants'],
    interviewRoundPreferences: ['Online Assessment', 'Phone Screen', 'Onsite (3 rounds)']
  },
  {
    companyName: 'microsoft',
    roleName: 'swe',
    topicWeights: { 'Arrays': 16, 'Trees': 14, 'Strings': 12, 'Dynamic Programming': 12, 'Linked List': 10, 'Hash Maps': 8, 'Binary Search': 8, 'Graphs': 6, 'Stack': 5, 'Heap': 4, 'Queue': 3, 'Greedy': 2 },
    difficultyBias: { easy: 20, medium: 55, hard: 25 },
    frequentlyTestedConcepts: ['Balanced approach across fundamentals', 'Tree and graph problems', 'DP tabulation', 'String manipulation', 'Linked list operations'],
    interviewRoundPreferences: ['Phone Screen', 'Onsite (4 rounds)', 'As-Appropriate Interview']
  },

  // ─── TCS ─────────────────────────────────────────────────────────────────────
  {
    companyName: 'tcs',
    roleName: 'assistant system engineer',
    topicWeights: { 'Arrays': 28, 'Strings': 25, 'Hash Maps': 12, 'Linked List': 10, 'Binary Search': 8, 'Stack': 5, 'Queue': 5, 'Two Pointers': 4, 'Trees': 2, 'Greedy': 1 },
    difficultyBias: { easy: 60, medium: 35, hard: 5 },
    frequentlyTestedConcepts: ['Basic array operations', 'String reversal and palindromes', 'Searching and sorting', 'Linked list basics', 'Pattern printing'],
    interviewRoundPreferences: ['NQT (Aptitude + Coding)', 'Technical Interview', 'HR Interview']
  },

  // ─── Meta ────────────────────────────────────────────────────────────────────
  {
    companyName: 'meta',
    roleName: 'swe',
    topicWeights: { 'Graphs': 18, 'Dynamic Programming': 16, 'Trees': 14, 'Arrays': 12, 'Strings': 10, 'Hash Maps': 8, 'Binary Search': 6, 'Backtracking': 5, 'Stack': 4, 'Heap': 3, 'Linked List': 2, 'Two Pointers': 2 },
    difficultyBias: { easy: 10, medium: 50, hard: 40 },
    frequentlyTestedConcepts: ['Graph problems (BFS, DFS)', 'Tree traversal patterns', 'DP on strings/arrays', 'Interval merging', 'Sliding window'],
    interviewRoundPreferences: ['Recruiter Screen', 'Phone Screen (2 coding)', 'Onsite (3 coding + 1 system design)']
  },
  {
    companyName: 'meta',
    roleName: 'frontend engineer',
    topicWeights: { 'Arrays': 22, 'Strings': 20, 'Trees': 14, 'Hash Maps': 12, 'Stack': 8, 'Dynamic Programming': 6, 'Sliding Window': 5, 'Two Pointers': 5, 'Linked List': 4, 'Graphs': 4 },
    difficultyBias: { easy: 20, medium: 55, hard: 25 },
    frequentlyTestedConcepts: ['DOM-like tree traversal', 'String processing', 'Array transformations', 'Event queue patterns', 'Hash map design'],
    interviewRoundPreferences: ['Recruiter Screen', 'Phone Screen', 'Onsite (2 coding + 1 frontend specific + 1 system design)']
  }
];

const seed = async () => {
  try {
    logger.info('Starting Company Role Profiles seeding...');
    await connectDB();

    await CompanyRoleProfile.deleteMany({});
    logger.info('Cleared existing CompanyRoleProfiles');

    const inserted = await CompanyRoleProfile.insertMany(COMPANY_ROLE_PROFILES);
    logger.info(`Successfully seeded ${inserted.length} CompanyRoleProfiles`);

    for (const profile of COMPANY_ROLE_PROFILES) {
      logger.info(`  ${profile.companyName.toUpperCase()} — ${profile.roleName}: ${profile.frequentlyTestedConcepts.length} concepts`);
    }

    await disconnectDB();
    process.exit(0);
  } catch (error) {
    logger.error('Failed to seed CompanyRoleProfiles:', error);
    process.exit(1);
  }
};

seed();
