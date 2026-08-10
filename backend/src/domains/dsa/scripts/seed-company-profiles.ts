import 'dotenv/config';
import { connectDB, disconnectDB } from '../../../database/connection';
import { CompanyProfile } from '../models/company-profile.model';
import { logger } from '../../../shared/logger';

const COMPANY_PROFILES = [
  {
    companyName: 'google',
    tier: 'TIER_1',
    topicWeights: {
      'Graphs': 20, 'Dynamic Programming': 18, 'Trees': 12, 'Arrays': 10,
      'Strings': 8, 'Binary Search': 8, 'Backtracking': 6, 'Trie': 5,
      'Hash Maps': 5, 'Stack': 3, 'Heap': 3, 'Union Find': 2
    },
    difficultyDistribution: { easy: 15, medium: 50, hard: 35 },
    similarCompanies: ['meta', 'apple', 'microsoft'],
    interviewRounds: ['Phone Screen', 'Online Assessment', 'Onsite (4-5 rounds)', 'Team Match'],
    rolePreferences: {
      'frontend': ['Arrays', 'Strings', 'Hash Maps', 'Trees', 'Dynamic Programming'],
      'backend': ['Graphs', 'Dynamic Programming', 'Trees', 'Binary Search', 'Trie'],
      'swe intern': ['Arrays', 'Strings', 'Hash Maps', 'Two Pointers', 'Binary Search', 'Trees']
    }
  },
  {
    companyName: 'amazon',
    tier: 'TIER_1',
    topicWeights: {
      'Arrays': 18, 'Trees': 15, 'Dynamic Programming': 12, 'Graphs': 10,
      'Linked List': 8, 'Hash Maps': 8, 'Greedy': 7, 'Stack': 6,
      'Binary Search': 5, 'Queue': 4, 'Sliding Window': 4, 'Heap': 3
    },
    difficultyDistribution: { easy: 20, medium: 55, hard: 25 },
    similarCompanies: ['microsoft', 'google', 'meta'],
    interviewRounds: ['Online Assessment', 'Phone Screen', 'Onsite Loop (4 rounds)', 'Bar Raiser'],
    rolePreferences: {
      'sde-1': ['Arrays', 'Trees', 'Linked List', 'Hash Maps', 'Dynamic Programming'],
      'sde-2': ['Dynamic Programming', 'Graphs', 'Trees', 'Binary Search', 'Greedy'],
      'swe intern': ['Arrays', 'Strings', 'Hash Maps', 'Linked List', 'Trees']
    }
  },
  {
    companyName: 'microsoft',
    tier: 'TIER_1',
    topicWeights: {
      'Arrays': 15, 'Strings': 12, 'Trees': 12, 'Dynamic Programming': 10,
      'Linked List': 10, 'Hash Maps': 8, 'Binary Search': 8, 'Graphs': 7,
      'Stack': 6, 'Queue': 5, 'Two Pointers': 4, 'Heap': 3
    },
    difficultyDistribution: { easy: 25, medium: 50, hard: 25 },
    similarCompanies: ['google', 'amazon', 'apple'],
    interviewRounds: ['Phone Screen', 'Online Assessment', 'Onsite (4 rounds)', 'As-Appropriate'],
    rolePreferences: {
      'swe': ['Arrays', 'Trees', 'Strings', 'Dynamic Programming', 'Linked List'],
      'swe intern': ['Arrays', 'Strings', 'Linked List', 'Binary Search', 'Trees'],
      'frontend': ['Arrays', 'Strings', 'Hash Maps', 'Stack', 'Trees']
    }
  },
  {
    companyName: 'meta',
    tier: 'TIER_1',
    topicWeights: {
      'Arrays': 16, 'Graphs': 14, 'Dynamic Programming': 14, 'Trees': 12,
      'Strings': 10, 'Hash Maps': 8, 'Binary Search': 6, 'Backtracking': 6,
      'Stack': 4, 'Linked List': 4, 'Heap': 3, 'Two Pointers': 3
    },
    difficultyDistribution: { easy: 15, medium: 50, hard: 35 },
    similarCompanies: ['google', 'apple', 'uber'],
    interviewRounds: ['Recruiter Screen', 'Phone Screen (2)', 'Onsite (3 coding + 1 system design)'],
    rolePreferences: {
      'swe': ['Graphs', 'Dynamic Programming', 'Trees', 'Arrays', 'Strings'],
      'frontend': ['Arrays', 'Strings', 'Trees', 'Hash Maps', 'Stack'],
      'backend': ['Graphs', 'Dynamic Programming', 'Trees', 'Binary Search', 'Hash Maps']
    }
  },
  {
    companyName: 'adobe',
    tier: 'TIER_2',
    topicWeights: {
      'Arrays': 18, 'Strings': 15, 'Trees': 12, 'Dynamic Programming': 10,
      'Hash Maps': 10, 'Linked List': 8, 'Binary Search': 7, 'Stack': 6,
      'Graphs': 5, 'Two Pointers': 4, 'Greedy': 3, 'Backtracking': 2
    },
    difficultyDistribution: { easy: 30, medium: 50, hard: 20 },
    similarCompanies: ['microsoft', 'paytm', 'razorpay'],
    interviewRounds: ['Online Test', 'Technical Phone Screen', 'Onsite (2-3 rounds)'],
    rolePreferences: {
      'swe': ['Arrays', 'Strings', 'Trees', 'Dynamic Programming', 'Hash Maps'],
      'frontend': ['Arrays', 'Strings', 'Hash Maps', 'Stack', 'Trees']
    }
  },
  {
    companyName: 'razorpay',
    tier: 'TIER_2',
    topicWeights: {
      'Arrays': 18, 'Strings': 12, 'Hash Maps': 12, 'Trees': 10,
      'Dynamic Programming': 10, 'Linked List': 8, 'Binary Search': 7,
      'Stack': 6, 'Queue': 5, 'Graphs': 5, 'Two Pointers': 4, 'Greedy': 3
    },
    difficultyDistribution: { easy: 25, medium: 55, hard: 20 },
    similarCompanies: ['paytm', 'phonepe', 'swiggy'],
    interviewRounds: ['Online Assessment', 'Technical Interview (2)', 'Hiring Manager'],
    rolePreferences: {
      'backend': ['Arrays', 'Hash Maps', 'Trees', 'Dynamic Programming', 'Binary Search'],
      'sde-1': ['Arrays', 'Strings', 'Hash Maps', 'Linked List', 'Trees']
    }
  },
  {
    companyName: 'paytm',
    tier: 'TIER_2',
    topicWeights: {
      'Arrays': 20, 'Strings': 15, 'Hash Maps': 10, 'Linked List': 10,
      'Trees': 10, 'Dynamic Programming': 8, 'Binary Search': 7,
      'Stack': 6, 'Queue': 5, 'Greedy': 4, 'Graphs': 3, 'Two Pointers': 2
    },
    difficultyDistribution: { easy: 30, medium: 50, hard: 20 },
    similarCompanies: ['razorpay', 'phonepe', 'flipkart'],
    interviewRounds: ['Online Test', 'Technical Interview (2)', 'Managerial Round'],
    rolePreferences: {
      'swe': ['Arrays', 'Strings', 'Hash Maps', 'Trees', 'Dynamic Programming'],
      'sde-1': ['Arrays', 'Strings', 'Linked List', 'Hash Maps', 'Binary Search']
    }
  },
  {
    companyName: 'tcs',
    tier: 'SERVICE',
    topicWeights: {
      'Arrays': 25, 'Strings': 20, 'Hash Maps': 12, 'Linked List': 10,
      'Binary Search': 8, 'Stack': 6, 'Queue': 6, 'Two Pointers': 5,
      'Trees': 4, 'Greedy': 2, 'Dynamic Programming': 1, 'Graphs': 1
    },
    difficultyDistribution: { easy: 50, medium: 40, hard: 10 },
    similarCompanies: ['infosys', 'wipro', 'cognizant', 'accenture'],
    interviewRounds: ['Online Aptitude Test', 'Coding Test', 'Technical Interview', 'HR Interview'],
    rolePreferences: {
      'ase': ['Arrays', 'Strings', 'Hash Maps', 'Linked List', 'Binary Search'],
      'swe': ['Arrays', 'Strings', 'Hash Maps', 'Stack', 'Queue']
    }
  },
  {
    companyName: 'infosys',
    tier: 'SERVICE',
    topicWeights: {
      'Arrays': 25, 'Strings': 20, 'Hash Maps': 12, 'Linked List': 10,
      'Binary Search': 8, 'Stack': 6, 'Queue': 6, 'Two Pointers': 5,
      'Trees': 4, 'Greedy': 2, 'Dynamic Programming': 1, 'Graphs': 1
    },
    difficultyDistribution: { easy: 50, medium: 40, hard: 10 },
    similarCompanies: ['tcs', 'wipro', 'cognizant', 'accenture'],
    interviewRounds: ['Online Test', 'Technical Interview', 'HR Interview'],
    rolePreferences: {
      'ase': ['Arrays', 'Strings', 'Hash Maps', 'Linked List', 'Binary Search'],
      'swe': ['Arrays', 'Strings', 'Hash Maps', 'Stack', 'Queue']
    }
  },
  {
    companyName: 'wipro',
    tier: 'SERVICE',
    topicWeights: {
      'Arrays': 25, 'Strings': 20, 'Hash Maps': 12, 'Linked List': 10,
      'Binary Search': 8, 'Stack': 6, 'Queue': 6, 'Two Pointers': 5,
      'Trees': 4, 'Greedy': 2, 'Dynamic Programming': 1, 'Graphs': 1
    },
    difficultyDistribution: { easy: 55, medium: 35, hard: 10 },
    similarCompanies: ['tcs', 'infosys', 'cognizant', 'accenture'],
    interviewRounds: ['Online Test', 'Technical Interview', 'HR Interview'],
    rolePreferences: {
      'ase': ['Arrays', 'Strings', 'Hash Maps', 'Linked List', 'Binary Search']
    }
  },
  {
    companyName: 'accenture',
    tier: 'SERVICE',
    topicWeights: {
      'Arrays': 25, 'Strings': 22, 'Hash Maps': 12, 'Linked List': 10,
      'Binary Search': 7, 'Stack': 6, 'Queue': 5, 'Two Pointers': 5,
      'Trees': 4, 'Greedy': 2, 'Dynamic Programming': 1, 'Graphs': 1
    },
    difficultyDistribution: { easy: 55, medium: 35, hard: 10 },
    similarCompanies: ['tcs', 'infosys', 'wipro', 'cognizant'],
    interviewRounds: ['Online Test', 'Technical Interview', 'HR Interview'],
    rolePreferences: {
      'ase': ['Arrays', 'Strings', 'Hash Maps', 'Linked List', 'Binary Search']
    }
  }
];

const seed = async () => {
  try {
    logger.info('Starting Company Profiles seeding...');
    await connectDB();

    await CompanyProfile.deleteMany({});
    logger.info('Cleared existing CompanyProfiles');

    const inserted = await CompanyProfile.insertMany(COMPANY_PROFILES);
    logger.info(`Successfully seeded ${inserted.length} CompanyProfiles`);

    for (const profile of COMPANY_PROFILES) {
      logger.info(`  ${profile.companyName.toUpperCase()}: ${profile.tier}, similar: [${profile.similarCompanies.join(', ')}]`);
    }

    await disconnectDB();
    process.exit(0);
  } catch (error) {
    logger.error('Failed to seed CompanyProfiles:', error);
    process.exit(1);
  }
};

seed();
