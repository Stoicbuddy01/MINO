const VALID_PROVIDERS = new Set(['groq', 'gemini']);

export const validateEnv = () => {
  const required = [
    'MONGODB_URI',
    'JWT_SECRET',
    'GOOGLE_CLIENT_ID',
    'GOOGLE_CLIENT_SECRET',
    'GOOGLE_CALLBACK_URL',
    'CLIENT_URL',
  ];

  const missing = required.filter((key) => !process.env[key]);

  if (missing.length > 0) {
    throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
  }

  const primary = (process.env.PRIMARY_AI_PROVIDER || 'groq').toLowerCase();
  const fallback = (process.env.FALLBACK_AI_PROVIDER || 'groq').toLowerCase();

  if (!VALID_PROVIDERS.has(primary)) {
    throw new Error(`Invalid PRIMARY_AI_PROVIDER: "${primary}". Must be one of: ${[...VALID_PROVIDERS].join(', ')}`);
  }
  if (!VALID_PROVIDERS.has(fallback)) {
    throw new Error(`Invalid FALLBACK_AI_PROVIDER: "${fallback}". Must be one of: ${[...VALID_PROVIDERS].join(', ')}`);
  }
  if (primary === fallback) {
    console.warn('[Env] WARNING: PRIMARY_AI_PROVIDER and FALLBACK_AI_PROVIDER are the same. No effective fallback will occur.');
  }
};

export const env = {
  NODE_ENV: process.env.NODE_ENV || 'development',
  PORT: parseInt(process.env.PORT || '5000', 10),
  HOST: process.env.HOST || 'localhost',

  // Database
  MONGODB_URI: process.env.MONGODB_URI || '',
  MONGODB_DB_NAME: process.env.MONGODB_DB_NAME || 'resume-platform',

  // JWT
  JWT_SECRET: process.env.JWT_SECRET || '',
  JWT_EXPIRY: process.env.JWT_EXPIRY || '7d',

  // Google OAuth
  GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID || '',
  GOOGLE_CLIENT_SECRET: process.env.GOOGLE_CLIENT_SECRET || '',
  GOOGLE_CALLBACK_URL: process.env.GOOGLE_CALLBACK_URL || '',

  // Frontend
  CLIENT_URL: process.env.CLIENT_URL || 'http://localhost:5173',

  // Security
  BCRYPT_ROUNDS: parseInt(process.env.BCRYPT_ROUNDS || '10', 10),

  // AI Service
  AI_PROVIDER: process.env.AI_PROVIDER || 'groq',
  GROQ_MODEL: process.env.GROQ_MODEL || 'openai/gpt-oss-20b',
  GEMINI_API_KEY: process.env.GEMINI_API_KEY || '',
  GROQ_API_KEYS: (process.env.GROQ_API_KEYS || process.env.GROQ_API_KEY || '')
    .split(',')
    .map((k) => k.trim())
    .filter(Boolean),

  // AI Provider Chain — primary attempts first, fallback on provider_error
  PRIMARY_AI_PROVIDER: (process.env.PRIMARY_AI_PROVIDER || 'groq').toLowerCase(),
  FALLBACK_AI_PROVIDER: (process.env.FALLBACK_AI_PROVIDER || 'groq').toLowerCase(),

  // ATS Analysis Mode — controls the primary ATS engine
  // Values: 'ai' (default) | 'local'
  ATS_ANALYSIS_MODE: process.env.ATS_ANALYSIS_MODE || 'ai',

  // AI Usage daily limits
  ATS_DAILY_LIMIT: parseInt(process.env.ATS_DAILY_LIMIT || '20', 10),
  TAILORING_DAILY_LIMIT: parseInt(process.env.TAILORING_DAILY_LIMIT || '20', 10),
  AI_REWRITE_DAILY_LIMIT: parseInt(process.env.AI_REWRITE_DAILY_LIMIT || '10', 10),
  CAREER_GAP_DAILY_LIMIT: parseInt(process.env.CAREER_GAP_DAILY_LIMIT || '20', 10),
  INTERVIEW_PREP_DAILY_LIMIT: parseInt(process.env.INTERVIEW_PREP_DAILY_LIMIT || '20', 10),
};

export const isDevelopment = env.NODE_ENV === 'development';
export const isProduction = env.NODE_ENV === 'production';
