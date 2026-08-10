export const UNIFIED_SKILLS_LIST = [
  'react', 'react.js', 'reactjs', 'node', 'node.js', 'nodejs', 'javascript', 'typescript',
  'python', 'java', 'aws', 'docker', 'kubernetes', 'sql', 'nosql', 'graphql',
  'c++', 'c#', 'ruby', 'php', 'swift', 'go', 'rust', 'angular', 'vue', 'spring boot',
  'mongodb', 'html', 'css', 'git', 'kotlin', 'devops', 'rest',
  'spring', 'django', 'flask', 'fastapi', 'postgresql', 'mysql', 'redis', 'elasticsearch',
  'terraform', 'jenkins', 'gitlab', 'github', 'bitbucket', 'agile', 'scrum', 'jira',
  'slack', 'salesforce', 'figma', 'sketch', 'adobe', 'blender', 'unity', 'unreal',
  'express', 'express.js', 'expressjs', 'tailwind', 'tailwind css', 'tailwindcss',
  'jwt', 'jwt authentication', 'supabase', 'prisma'
];

/**
 * Normalizes a skill name for variations comparison.
 * - Strips special characters except + and # (for C++, C#)
 * - Lowercases and trims
 * - Strips trailing 'js' suffix where appropriate
 * - Translates common aliases
 */
export function normalizeSkill(str: string): string {
  let normalized = (str || '')
    .toLowerCase()
    .replace(/[^a-z0-9+#]/g, '') // strip special characters except + and # (for C++, C#)
    .trim();

  // Normalize common JS framework variations (e.g. reactjs -> react, nodejs -> node)
  if (normalized.endsWith('js') && normalized.length > 2 && normalized !== 'redis') {
    normalized = normalized.slice(0, -2);
  }

  // Normalize common name aliases
  if (normalized === 'javascript') return 'js';
  if (normalized === 'typescript') return 'ts';
  if (normalized === 'mongodb') return 'mongo';
  if (normalized === 'tailwindcss' || normalized === 'tailwind') return 'tailwind';
  if (normalized === 'jwtauthentication' || normalized === 'jwt') return 'jwt';
  if (normalized === 'restapi' || normalized === 'restapis' || normalized === 'rest') return 'rest';

  return normalized;
}

/**
 * Extracts recognized skills from target text (e.g. Job Description).
 * Ensures no duplicates occur based on their normalized variants.
 */
export function extractSkillsFromText(text: string): string[] {
  const jdLower = (text || '').toLowerCase();
  const foundSkills: string[] = [];
  const addedNormalized = new Set<string>();

  for (const skill of UNIFIED_SKILLS_LIST) {
    const escapedKeyword = skill.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`\\b${escapedKeyword}\\b`, 'i');
    
    if (regex.test(jdLower)) {
      const norm = normalizeSkill(skill);
      if (!addedNormalized.has(norm)) {
        addedNormalized.add(norm);
        
        // Return clean display formatting
        const displayKeyword = 
          skill === 'aws' ? 'AWS' : 
          skill === 'sql' ? 'SQL' : 
          skill === 'jwt' ? 'JWT' : 
          skill.charAt(0).toUpperCase() + skill.slice(1);
        foundSkills.push(displayKeyword);
      }
    }
  }

  return foundSkills;
}

export interface IDiscoveredSkill {
  skill: string;
  source: 'summary' | 'skills' | 'experience' | 'project';
}

export interface IResumeSkillProfile {
  knownSkills: string[];
  discoveredSkills: IDiscoveredSkill[];
  allSkills: string[];
  categories: Record<string, string[]>;
}

// Set of common resume action verbs, grammatical stop words, and generic nouns to filter noise
export const DYNAMIC_SKILL_BLACKLIST = new Set([
  // Grammatical stop words
  'a', 'an', 'the', 'and', 'but', 'or', 'if', 'as', 'at', 'by', 'for', 'in', 'of', 'on', 'to', 'with', 'from',
  'about', 'against', 'between', 'into', 'through', 'during', 'before', 'after', 'above', 'below', 'up', 'down',
  'out', 'off', 'over', 'under', 'again', 'further', 'then', 'once', 'here', 'there', 'when', 'where', 'why', 'how',
  'all', 'any', 'both', 'each', 'few', 'more', 'most', 'other', 'some', 'such', 'no', 'nor', 'not', 'only', 'own', 'same',
  'so', 'than', 'too', 'very', 's', 't', 'can', 'will', 'just', 'should', 'now', 'this', 'that', 'these', 'those',

  // Common verbs and gerunds
  'led', 'directed', 'optimized', 'built', 'designed', 'implemented', 'drove', 'collaborated', 'managed',
  'created', 'engineered', 'delivered', 'deployed', 'helped', 'worked', 'participated', 'assisted', 'contributed',
  'reduced', 'achieved', 'increased', 'improved', 'enhanced', 'accelerated', 'applied', 'published', 'presented',
  'modernised', 'modernized', 'increasing', 'reducing', 'collaborating', 'analyzing', 'spending', 'generating',
  'testing', 'developing', 'planning', 'integrating', 'transitioning', 'automating', 'mentoring', 'tutoring',
  'handled', 'completed', 'resulted', 'processed', 'utilized', 'used', 'made', 'produced', 'build', 'design',
  'optimize', 'implement', 'drive', 'collaborate', 'manage', 'create', 'engineer', 'deliver', 'deploy', 'help',
  'work', 'participate', 'assist', 'contribute', 'reduce', 'achieve', 'increase', 'improve', 'enhance', 'accelerate',
  'apply', 'publish', 'present', 'test', 'develop', 'plan', 'integrate', 'transition', 'automate', 'mentor', 'tutor',
  'building', 'optimizing', 'designing', 'implementing', 'driving', 'collaborating', 'managing', 'creating',
  'engineering', 'delivering', 'deploying', 'helping', 'working', 'participating', 'assisting', 'contributing',

  // Resume section / academic terms
  'bachelor', 'btech', 'master', 'phd', 'university', 'college', 'school', 'institute', 'science', 'arts',
  'commerce', 'information', 'technology', 'engineering', 'software', 'developer', 'engineer', 'lead', 'intern',
  'associate', 'manager', 'director', 'project', 'projects', 'experience', 'education', 'summary', 'skills',
  'certifications', 'awards', 'languages', 'interests', 'hobbies', 'activity', 'activities', 'academic',
  'coursework', 'institution', 'degree', 'field', 'gpa', 'grade', 'graduated', 'relevant',

  // Job titles / seniority adjectives
  'senior', 'junior', 'principal', 'staff', 'entry', 'mid', 'level', 'full', 'fullstack', 'frontend', 'backend',

  // Generic descriptive adjectives that get capitalized in titles
  'agentic', 'experienced', 'autonomous', 'intelligent', 'advanced', 'modern', 'scalable', 'efficient',
  'robust', 'dynamic', 'innovative', 'interactive', 'responsive', 'distributed', 'concurrent',

  // Generic nouns commonly capitalized in project/experience titles
  'assistant', 'agent', 'agents', 'workflow', 'workflows', 'pipeline', 'pipelines', 'flow', 'flows',
  'graph', 'graphs', 'state', 'states', 'multi', 'core', 'engine', 'engines', 'hub', 'portal',
  'tracker', 'dashboard', 'builder', 'generator', 'analyzer', 'processor', 'handler', 'router',

  // Generic nouns
  'app', 'apps', 'application', 'applications', 'platform', 'platforms', 'system', 'systems', 'user', 'users',
  'team', 'teams', 'member', 'members', 'uptime', 'latency', 'accuracy', 'bug', 'bugs', 'report', 'reports',
  'dataset', 'datasets', 'database', 'databases', 'national', 'conference', 'research', 'paper', 'papers',
  'journal', 'journals', 'time', 'speed', 'rate', 'performance', 'client', 'clients', 'server', 'servers',
  'mobile', 'web', 'cloud', 'architecture', 'architectures', 'data', 'analysis', 'analytics', 'tool', 'tools',
  'code', 'program', 'programs', 'programming', 'script', 'scripts', 'development', 'production', 'testing',
  'feature', 'features', 'product', 'products', 'services', 'service', 'integration', 'integrations',
  'framework', 'frameworks', 'library', 'libraries', 'stack', 'stacks', 'solution', 'solutions',

  // Common verbs that look like proper nouns when capitalized in bullet starts
  'architected', 'launched', 'founded', 'spearheaded', 'streamlined', 'migrated', 'refactored',
  'containerized', 'orchestrated', 'monitored', 'documented', 'reviewed', 'shipped', 'scaled',

  // Months
  'january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december',

  // Non-tech proper nouns
  'ankit', 'saha', 'ashmita', 'chatterjee', 'asansol', 'dxtcreators', 'greenox', 'fingenx', 'techcorp', 'company'
]);

/**
 * Extracts a complete skill profile from the resume, identifying both
 * known skills and dynamically discovered skills, with source tracking.
 */
export function extractResumeSkillProfile(resume: any): IResumeSkillProfile {
  const known = new Set<string>();
  const discoveredMap = new Map<string, IDiscoveredSkill>();
  const categories: Record<string, string[]> = {};

  const normalizedUnified = new Set(UNIFIED_SKILLS_LIST.map(s => normalizeSkill(s)));

  // Helper to add a skill from a structured source
  const addStructuredSkill = (skillStr: string, source: 'skills' | 'experience' | 'project') => {
    if (!skillStr) return;
    const norm = normalizeSkill(skillStr);
    if (!norm) return;

    if (normalizedUnified.has(norm)) {
      known.add(norm);
    } else {
      const cleanLower = norm.replace(/[^a-z0-9]/g, '');
      if (
        !DYNAMIC_SKILL_BLACKLIST.has(cleanLower) &&
        !DYNAMIC_SKILL_BLACKLIST.has(norm) &&
        norm.length > 2 &&
        norm.length <= 25
      ) {
        // Keep original casing for discovered skills
        discoveredMap.set(norm, {
          skill: skillStr.trim(),
          source
        });
      }
    }
  };

  // Helper to scan a text block for potential known & discovered skills
  const scanText = (text: string, source: 'summary' | 'experience' | 'project') => {
    if (!text) return;
    const textLower = text.toLowerCase();

    // 1. Scan for known skills (from UNIFIED_SKILLS_LIST)
    for (const skill of UNIFIED_SKILLS_LIST) {
      const escapedKeyword = skill.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(`\\b${escapedKeyword}\\b`, 'i');
      if (regex.test(textLower)) {
        const norm = normalizeSkill(skill);
        if (norm) {
          known.add(norm);
        }
      }
    }

    // 2. Scan for discovered skills
    // Helper to evaluate and add a discovered candidate from text
    const addTextDiscoveredCandidate = (rawToken: string) => {
      const norm = normalizeSkill(rawToken);
      if (!norm) return;
      if (normalizedUnified.has(norm)) return;

      const cleanLower = norm.replace(/[^a-z0-9]/g, '');
      if (
        !DYNAMIC_SKILL_BLACKLIST.has(cleanLower) &&
        !DYNAMIC_SKILL_BLACKLIST.has(norm) &&
        norm.length > 2 &&
        norm.length <= 25
      ) {
        discoveredMap.set(norm, {
          skill: rawToken.trim(),
          source
        });
      }
    };

    // A. Multi-word phrases ending in AI or Code (e.g., Gemini AI, Claude Code, Mistral AI)
    const phraseRegex = /\b([A-Z][a-zA-Z0-9]*\s+(?:AI|Code))\b/g;
    let match;
    while ((match = phraseRegex.exec(text)) !== null) {
      addTextDiscoveredCandidate(match[1]);
    }

    const textWithoutPhrases = text.replace(phraseRegex, ' ');

    // B. PascalCase / CamelCase words
    const camelRegex = /\b([A-Z][a-z0-9]+[A-Z][a-zA-Z0-9]*)\b/g;
    while ((match = camelRegex.exec(textWithoutPhrases)) !== null) {
      addTextDiscoveredCandidate(match[1]);
    }

    // C. General capitalized words (could be Pinecone, Bun, Qdrant)
    const capWordRegex = /\b([A-Z][a-zA-Z0-9+#.-]*)\b/g;
    while ((match = capWordRegex.exec(textWithoutPhrases)) !== null) {
      addTextDiscoveredCandidate(match[1]);
    }
  };

  // 1. Process Structured Resume Skills
  if (resume.skills && Array.isArray(resume.skills)) {
    for (const cat of resume.skills) {
      const catName = cat.name || 'Other';
      if (cat.skills && Array.isArray(cat.skills)) {
        const catNorms: string[] = [];
        for (const skill of cat.skills) {
          addStructuredSkill(skill, 'skills');
          const norm = normalizeSkill(skill);
          if (norm) {
            catNorms.push(norm);
          }
        }
        if (catNorms.length > 0) {
          categories[catName] = catNorms;
        }
      }
    }
  }

  // 2. Process Experience Technologies, Position, and Bullets
  if (resume.experience && Array.isArray(resume.experience)) {
    for (const exp of resume.experience) {
      if (exp.technologies && Array.isArray(exp.technologies)) {
        for (const tech of exp.technologies) {
          addStructuredSkill(tech, 'experience');
        }
      }
      if (exp.position) {
        scanText(exp.position, 'experience');
      }
      if (exp.bullets && Array.isArray(exp.bullets)) {
        for (const bullet of exp.bullets) {
          const bulletText = typeof bullet === 'string' ? bullet : bullet?.text;
          if (bulletText) {
            scanText(bulletText, 'experience');
          }
        }
      }
    }
  }

  // 3. Process Project Technologies, Title, and Bullets
  if (resume.projects && Array.isArray(resume.projects)) {
    for (const proj of resume.projects) {
      if (proj.technologies && Array.isArray(proj.technologies)) {
        for (const tech of proj.technologies) {
          addStructuredSkill(tech, 'project');
        }
      }
      if (proj.title) {
        scanText(proj.title, 'project');
      }
      if (proj.bullets && Array.isArray(proj.bullets)) {
        for (const bullet of proj.bullets) {
          const bulletText = typeof bullet === 'string' ? bullet : bullet?.text;
          if (bulletText) {
            scanText(bulletText, 'project');
          }
        }
      }
    }
  }

  // 4. Process Summary Text
  const summaryText = resume.personalInfo?.summary || resume.summary;
  if (summaryText) {
    scanText(summaryText, 'summary');
  }

  const knownSkills = Array.from(known);
  const discoveredSkills = Array.from(discoveredMap.values());
  const allSkillsSet = new Set([...knownSkills, ...Array.from(discoveredMap.keys())]);
  const allSkills = Array.from(allSkillsSet);

  return {
    knownSkills,
    discoveredSkills,
    allSkills,
    categories
  };
}

/**
 * Auto-Growth Mechanism:
 * Query database occurrences of discoveredSkills and flag candidate technologies for UNIFIED_SKILLS_LIST promotion.
 */
export async function suggestSkillsForPromotion(threshold = 5): Promise<string[]> {
  const mongoose = await import('mongoose');
  const db = mongoose.connection.db;
  if (!db) {
    throw new Error('Database connection is not active.');
  }

  const cursor = db.collection('atsreports').aggregate([
    { $unwind: '$discoveredSkills' },
    {
      $group: {
        _id: '$discoveredSkills.skill',
        count: { $sum: 1 }
      }
    },
    { $match: { count: { $gte: threshold } } },
    { $sort: { count: -1 } }
  ]);

  const results = await cursor.toArray();
  const suggestions: string[] = [];

  for (const item of results) {
    suggestions.push(item._id);
    console.log(`[Auto-Growth] Promoted Skill Candidate: "${item._id}" (Count: ${item.count}) - Candidate for UNIFIED_SKILLS_LIST`);
  }

  return suggestions;
}

