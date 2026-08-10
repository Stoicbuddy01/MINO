import { REGEX_PATTERNS, COMMON_TECHNOLOGIES } from '../constants/aliases';
import type { Experience } from '@shared-types/resume';

function uuidv4(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export const extractExperience = (
  sectionContent: string,
  warnings: string[] = []
): { data: Experience[]; warnings: string[] } => {
  const experiences: Experience[] = [];
  const newWarnings = [...warnings];
  const lines = sectionContent.split('\n');

  let currentExp: Partial<Experience> | null = null;

  for (const line of lines) {
    const trimmed = line.trim();

    // Look for company and position line (Company | Position or Company - Position)
    if (trimmed.match(/\||-|–/) && !trimmed.startsWith('-') && !trimmed.startsWith('•')) {
      if (currentExp && currentExp.bullets && currentExp.bullets.length > 0) {
        experiences.push(createExperienceObject(currentExp));
      }

      const parts = trimmed.split(/\||-|–/).map((p) => p.trim());
      currentExp = {
        _id: uuidv4(),
        company: parts[0] || '',
        position: parts[1] || '',
        startDate: extractDate(trimmed),
        isCurrent: /present|current|ongoing/i.test(trimmed),
        bullets: [],
      };
    } else if (currentExp && (trimmed.startsWith('-') || trimmed.startsWith('•') || trimmed.startsWith('*'))) {
      const bullet = trimmed.replace(/^[-•*]\s*/, '').trim();
      if (bullet.length > 0) {
        (currentExp.bullets as any[]).push({
          _id: uuidv4(),
          text: bullet,
        });

        const techs = extractTechnologies(bullet);
        if (techs.length > 0) {
          if (!currentExp.technologies) currentExp.technologies = [];
          currentExp.technologies = [...new Set([...currentExp.technologies, ...techs])];
        }
      }
    }
  }

  if (currentExp && currentExp.bullets && currentExp.bullets.length > 0) {
    experiences.push(createExperienceObject(currentExp));
  }

  if (experiences.length === 0) {
    newWarnings.push('No work experience found');
  }

  return { data: experiences, warnings: newWarnings };
};

const createExperienceObject = (exp: Partial<Experience>): Experience => {
  return {
    _id: exp._id!,
    company: exp.company || '',
    position: exp.position || '',
    startDate: exp.startDate || '',
    isCurrent: exp.isCurrent || false,
    bullets: exp.bullets || [],
    technologies: exp.technologies,
  };
};

const extractDate = (text: string): string => {
  const match = text.match(REGEX_PATTERNS.dateRange);
  if (match) {
    return match[0];
  }
  return '';
};

const extractTechnologies = (text: string): string[] => {
  const found: Set<string> = new Set();
  const lowerText = text.toLowerCase();

  for (const tech of COMMON_TECHNOLOGIES) {
    if (new RegExp(`\\b${tech}\\b`, 'i').test(lowerText)) {
      found.add(tech);
    }
  }

  return Array.from(found);
};
