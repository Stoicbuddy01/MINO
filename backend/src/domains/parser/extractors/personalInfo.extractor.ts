import { REGEX_PATTERNS } from '../constants/aliases';
import type { PersonalInfo } from '@shared-types/resume';

export const extractPersonalInfo = (
  headerContent: string,
  warnings: string[] = []
): { data: PersonalInfo; warnings: string[] } => {
  const personalInfo: PersonalInfo = {
    fullName: '',
    email: '',
  };
  const newWarnings = [...warnings];

  const lines = headerContent.split('\n').slice(0, 10);

  // Extract email
  for (const line of lines) {
    const emailMatch = line.match(REGEX_PATTERNS.email);
    if (emailMatch && !personalInfo.email) {
      personalInfo.email = emailMatch[0];
      break;
    }
  }
  if (!personalInfo.email) {
    newWarnings.push('No email address found');
  }

  // Extract phone
  for (const line of lines) {
    const phoneMatch = line.match(REGEX_PATTERNS.phone);
    if (phoneMatch && !personalInfo.phone) {
      personalInfo.phone = phoneMatch[0];
      break;
    }
  }

  // Extract LinkedIn or GitHub URL
  for (const line of lines) {
    const linkedinMatch = line.match(REGEX_PATTERNS.linkedin);
    if (linkedinMatch) {
      personalInfo.profileUrl = linkedinMatch[0];
      break;
    }
    const githubMatch = line.match(REGEX_PATTERNS.github);
    if (githubMatch) {
      personalInfo.profileUrl = githubMatch[0];
      break;
    }
  }

  // Extract name (usually first non-email, non-url line)
  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.length > 0 && trimmed.length < 100 && !trimmed.match(REGEX_PATTERNS.email)) {
      personalInfo.fullName = trimmed;
      break;
    }
  }
  if (!personalInfo.fullName) {
    newWarnings.push('No name found');
  }

  return { data: personalInfo, warnings: newWarnings };
};
