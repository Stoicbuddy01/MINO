import { REGEX_PATTERNS } from '../constants/aliases';
import type { Education } from '@shared-types/resume';

function uuidv4(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export const extractEducation = (
  sectionContent: string,
  warnings: string[] = []
): { data: Education[]; warnings: string[] } => {
  const education: Education[] = [];
  const newWarnings = [...warnings];
  const lines = sectionContent.split('\n');

  for (const line of lines) {
    const trimmed = line.trim();

    if (trimmed.match(REGEX_PATTERNS.degree)) {
      education.push({
        _id: uuidv4(),
        institution: extractInstitution(trimmed),
        degree: extractDegree(trimmed),
        field: extractField(trimmed),
        startDate: extractDateRange(trimmed)?.start,
        endDate: extractDateRange(trimmed)?.end,
      });
    }
  }

  if (education.length === 0) {
    newWarnings.push('No education entries found');
  }

  return { data: education, warnings: newWarnings };
};

const extractDegree = (text: string): string => {
  const match = text.match(REGEX_PATTERNS.degree);
  return match ? match[1] : '';
};

const extractInstitution = (text: string): string => {
  const parts = text.split(/,|–|-/);
  return parts[0]?.trim() || '';
};

const extractField = (text: string): string => {
  const match = text.match(/in\s+([^,–\-]+)/i);
  return match ? match[1].trim() : '';
};

const extractDateRange = (text: string): { start: string; end: string } | null => {
  const match = text.match(REGEX_PATTERNS.dateRange);
  if (match) {
    const parts = match[0].split(/[-–to]/);
    return {
      start: parts[0].trim(),
      end: parts.length > 1 ? parts[1].trim() : '',
    };
  }
  return null;
};
