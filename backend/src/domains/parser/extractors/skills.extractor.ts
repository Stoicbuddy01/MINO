import { COMMON_TECHNOLOGIES } from '../constants/aliases';
import type { SkillCategory } from '@shared-types/resume';

function uuidv4(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export const extractSkills = (
  sectionContent: string,
  warnings: string[] = []
): { data: SkillCategory[]; warnings: string[] } => {
  const skills: SkillCategory[] = [];
  const newWarnings = [...warnings];

  const techSkills = extractTechnologies(sectionContent);
  if (techSkills.length > 0) {
    skills.push({
      _id: uuidv4(),
      name: 'Technical',
      skills: techSkills,
    });
  }

  const softSkills = extractSoftSkills(sectionContent);
  if (softSkills.length > 0) {
    skills.push({
      _id: uuidv4(),
      name: 'Soft Skills',
      skills: softSkills,
    });
  }

  if (skills.length === 0) {
    newWarnings.push('No skills found');
  }

  return { data: skills, warnings: newWarnings };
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

const extractSoftSkills = (text: string): string[] => {
  const found: Set<string> = new Set();
  const softSkills = ['leadership', 'communication', 'teamwork', 'problem-solving', 'project management'];

  for (const skill of softSkills) {
    if (new RegExp(`\\b${skill}\\b`, 'i').test(text)) {
      found.add(skill);
    }
  }

  return Array.from(found);
};
