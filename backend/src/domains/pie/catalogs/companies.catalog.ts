export interface CompanyTargetProfile {
  id: string;
  name: string;
  tier: 'tier1_tech' | 'tier2_tech' | 'service_it' | 'startup';
  interviewStyle: string;
  oaPattern: string;
  difficultyRating: number; // 1-10
  preferredSkills: string[];
  preferredProjects: string[];
  hiringTrend: 'aggressive' | 'steady' | 'selective';
  dsaTopics: string[];
  interviewTopics: string[];
}

export const COMPANY_CATALOG: Record<string, CompanyTargetProfile> = {
  google: {
    id: 'google',
    name: 'Google',
    tier: 'tier1_tech',
    interviewStyle: 'Heavy algorithmic problem solving, system design, leadership principles',
    oaPattern: '2 complex coding questions on Graphs/DP (90 mins)',
    difficultyRating: 9.5,
    preferredSkills: ['C++', 'Java', 'Python', 'Go', 'Distributed Systems', 'System Design', 'Algorithms'],
    preferredProjects: ['Distributed File System', 'High-throughput Microservices', 'Custom Compiler/OS'],
    hiringTrend: 'selective',
    dsaTopics: ['Graphs', 'Dynamic Programming', 'Tries', 'Segment Trees', 'Heap'],
    interviewTopics: ['Concurrency', 'Distributed Storage', 'API Design', 'System Tradeoffs'],
  },
  amazon: {
    id: 'amazon',
    name: 'Amazon',
    tier: 'tier1_tech',
    interviewStyle: '14 Leadership Principles (STAR method), medium-hard DSA, low-level design',
    oaPattern: '2 coding problems + Work Simulation & Behavioral (120 mins)',
    difficultyRating: 8.8,
    preferredSkills: ['Java', 'AWS', 'Object-Oriented Design', 'Microservices', 'DynamoDB', 'System Design'],
    preferredProjects: ['E-Commerce Platform', 'Order Processing Engine', 'Cloud Automation Tool'],
    hiringTrend: 'steady',
    dsaTopics: ['Trees', 'Graphs', 'Hashing', 'Heaps', 'Sliding Window'],
    interviewTopics: ['Amazon LPs', 'LLD / Object Oriented Design', 'Scalability'],
  },
  microsoft: {
    id: 'microsoft',
    name: 'Microsoft',
    tier: 'tier1_tech',
    interviewStyle: 'Data Structures, algorithms, system design, culture fit',
    oaPattern: '3 coding problems (70 mins)',
    difficultyRating: 8.5,
    preferredSkills: ['C#', '.NET', 'TypeScript', 'Azure', 'C++', 'System Architecture'],
    preferredProjects: ['Cloud Management Portal', 'Collaboration App', 'DevOps Pipeline Tool'],
    hiringTrend: 'steady',
    dsaTopics: ['Arrays', 'Strings', 'Linked Lists', 'Trees', 'Recursion'],
    interviewTopics: ['System Design', 'OOP', 'Code Cleanliness', 'Problem Solving'],
  },
  meta: {
    id: 'meta',
    name: 'Meta',
    tier: 'tier1_tech',
    interviewStyle: 'Fast-paced coding speed rounds (2 problems per 45 mins), system design',
    oaPattern: 'CodeSignal / Hackerrank 4 problems (70 mins)',
    difficultyRating: 9.2,
    preferredSkills: ['React', 'Python', 'C++', 'GraphQL', 'PyTorch', 'Distributed Systems'],
    preferredProjects: ['Social Network Feed System', 'Real-time Messaging Engine', 'AI Model Pipeline'],
    hiringTrend: 'selective',
    dsaTopics: ['Graphs (BFS/DFS)', 'Trees', 'Binary Search', 'Arrays/Strings', 'Recursion'],
    interviewTopics: ['Coding Speed & Precision', 'Product Architecture', 'Scale'],
  },
  tcs: {
    id: 'tcs',
    name: 'TCS',
    tier: 'service_it',
    interviewStyle: 'Aptitude, basic programming fundamentals, SQL, communication skills',
    oaPattern: 'TCS NQT: Quantitative Aptitude, Logical Reasoning, Verbal, Coding (180 mins)',
    difficultyRating: 5.5,
    preferredSkills: ['Java', 'Python', 'SQL', 'C', 'HTML/CSS', 'OOP Basics'],
    preferredProjects: ['Student Management System', 'Library Portal', 'Basic Web App'],
    hiringTrend: 'aggressive',
    dsaTopics: ['Arrays', 'Strings', 'Sorting', 'Basic Searching', 'Math'],
    interviewTopics: ['Basic SQL Queries', 'OOP Concepts', 'Project Explanation', 'Puzzles'],
  },
  infosys: {
    id: 'infosys',
    name: 'Infosys',
    tier: 'service_it',
    interviewStyle: 'HackWithInfy / InfyTQ test, technical interview on fundamentals & projects',
    oaPattern: 'Aptitude + 3 coding questions (100 mins)',
    difficultyRating: 6.0,
    preferredSkills: ['Java', 'Python', 'DBMS', 'Web Technologies', 'Data Structures Basics'],
    preferredProjects: ['Inventory Management System', 'Hospital Management', 'E-Learning Portal'],
    hiringTrend: 'steady',
    dsaTopics: ['Arrays', 'Strings', 'Stack', 'Queue', 'Basic Recursion'],
    interviewTopics: ['DBMS & Normalization', 'Core Java', 'Data Structures', 'Soft Skills'],
  },
};
