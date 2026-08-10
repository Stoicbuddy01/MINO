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

export interface SectionAliasConfig {
  [sectionType: string]: string[];
}

export const createSectionAliasConfig = (custom?: Partial<SectionAliasConfig>): SectionAliasConfig => {
  return { ...SECTION_ALIASES, ...custom };
};

export const loadSectionAliases = (): SectionAliasConfig => {
  // Future: Load from environment or database config
  // For now: Return defaults
  return SECTION_ALIASES;
};
