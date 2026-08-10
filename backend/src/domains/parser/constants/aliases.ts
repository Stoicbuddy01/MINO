// Section name aliases for normalization
export const SECTION_ALIASES = {
  experience: [
    'work experience',
    'professional experience',
    'employment',
    'career',
    'experience',
    'employment history',
    'professional history',
    'work',
    'jobs',
  ],
  education: [
    'education',
    'academic background',
    'educational background',
    'academics',
    'schooling',
    'university',
    'college',
    'training',
  ],
  skills: [
    'skills',
    'core competencies',
    'technical skills',
    'expertise',
    'proficiencies',
    'competencies',
    'abilities',
    'technologies',
    'tools',
  ],
  projects: [
    'projects',
    'portfolio',
    'notable work',
    'highlights',
    'accomplishments',
    'selected projects',
    'work samples',
  ],
  certifications: [
    'certifications',
    'licenses',
    'credentials',
    'certificates',
    'awards',
    'accreditations',
  ],
  summary: [
    'summary',
    'professional summary',
    'objective',
    'profile',
    'about',
    'overview',
    'introduction',
  ],
};

// Regex patterns for common resume elements
export const REGEX_PATTERNS = {
  // Date patterns: MM/YYYY, MM-YYYY, M/YYYY, Jan 2020, January 2020, etc.
  date: /^(0?[1-9]|1[0-2])([\/-])(19|20\d{2})|^(January|February|March|April|May|June|July|August|September|October|November|December|Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s+(19|20\d{2})/i,

  // Email pattern
  email: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/,

  // Phone pattern: (123) 456-7890, 123-456-7890, 123.456.7890, etc.
  phone: /(?:\+?1[-.\s]?)?\(?([0-9]{3})\)?[-.\s]?([0-9]{3})[-.\s]?([0-9]{4})\b/,

  // LinkedIn URL
  linkedin: /https?:\/\/(www\.)?linkedin\.com\/in\/[a-z0-9-]+/i,

  // GitHub URL
  github: /https?:\/\/(www\.)?github\.com\/[a-z0-9-]+/i,

  // Website/portfolio URL
  website: /https?:\/\/[^\s]+/,

  // Bullet points
  bulletPoint: /^[\s]*[-•*]\s+/,

  // Date range (e.g., "Jan 2020 - Dec 2021" or "01/2020 - 12/2021")
  dateRange: /(0?[1-9]|1[0-2])([\/-])(19|20\d{2})\s*[-–to]*\s*(0?[1-9]|1[0-2])([\/-])(19|20\d{2})|(January|February|March|April|May|June|July|August|September|October|November|December|Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s+(19|20\d{2})\s*[-–to]*\s*(January|February|March|April|May|June|July|August|September|October|November|December|Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s+(19|20\d{2})/i,

  // Company name usually followed by dates or location
  companyPattern: /^(.+?)\s+(\(|,|\||–|-|present|current|0?[1-9]|1[0-2])/i,

  // Degree names
  degree: /(bachelor|master|phd|doctorate|associate|diploma|certificate|b\.?s\.?|b\.?a\.?|m\.?s\.?|m\.?a\.?|m\.?b\.?a\.?|m\.?tech|b\.?tech)/i,
};

// Confidence scoring weights
export const CONFIDENCE_WEIGHTS = {
  missingPersonalInfo: {
    email: -20,
    fullName: -20,
    phone: -5,
  },
  missingSection: {
    experience: -15,
    education: -10,
    skills: -10,
    projects: -5,
  },
  incompleteData: {
    experienceNoBullets: -2,
    educationNoGPA: -1,
    noTechnologies: -1,
  },
  dataQuality: {
    noWarnings: 5,
    allSectionsPresent: 5,
  },
};

// Parser thresholds
export const PARSER_THRESHOLDS = {
  minConfidenceScore: 40, // Resume must be at least 40% confident to be usable
  maxConfidenceScore: 100,
  minBulletLength: 10, // Minimum characters for a bullet point
  minSectionContentLength: 50, // Minimum characters for section to be considered valid
  dateParsingTolerance: 2, // Years of tolerance for date ranges
};

// Common programming languages and technologies
export const COMMON_TECHNOLOGIES = [
  'javascript',
  'typescript',
  'python',
  'java',
  'c#',
  'c++',
  'golang',
  'rust',
  'php',
  'ruby',
  'swift',
  'kotlin',
  'scala',
  'r',
  'matlab',
  'node.js',
  'express',
  'react',
  'angular',
  'vue',
  'svelte',
  'next.js',
  'nuxt',
  'django',
  'flask',
  'fastapi',
  'spring',
  'asp.net',
  'rails',
  'laravel',
  'mongodb',
  'postgresql',
  'mysql',
  'redis',
  'elasticsearch',
  'cassandra',
  'dynamodb',
  'firebase',
  'aws',
  'azure',
  'gcp',
  'docker',
  'kubernetes',
  'terraform',
  'jenkins',
  'gitlab',
  'github',
  'git',
  'linux',
  'unix',
  'windows',
  'macos',
  'html',
  'css',
  'sass',
  'less',
  'graphql',
  'rest',
  'soap',
  'grpc',
  'mqtt',
  'rabbitmq',
  'kafka',
  'jenkins',
  'circleci',
  'travis',
  'pytest',
  'jest',
  'junit',
  'mocha',
  'agile',
  'scrum',
  'jira',
  'confluence',
];

// Common soft skills
export const COMMON_SOFT_SKILLS = [
  'leadership',
  'communication',
  'teamwork',
  'problem-solving',
  'analytical',
  'critical thinking',
  'project management',
  'stakeholder management',
  'negotiation',
  'presentation',
  'time management',
  'adaptability',
  'collaboration',
  'mentoring',
  'training',
];

// Degree types for normalization
export const DEGREE_TYPES = {
  'bachelors': ['b.s.', 'b.a.', 'bs', 'ba', 'bachelor', 'bachelor of science', 'bachelor of arts'],
  'masters': ['m.s.', 'm.a.', 'ms', 'ma', 'master', 'master of science', 'master of arts'],
  'phd': ['ph.d.', 'phd', 'doctorate', 'doctor of philosophy'],
  'associate': ['a.s.', 'a.a.', 'associate'],
  'diploma': ['diploma', 'hs diploma', 'high school diploma'],
};
