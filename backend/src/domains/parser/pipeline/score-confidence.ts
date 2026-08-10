import { CONFIDENCE_WEIGHTS } from '../constants/aliases';
import type { Resume } from '@shared-types/resume';

export const scoreConfidenceStage = (
  resume: Partial<Resume>,
  sectionsDetected: number = 0
): number => {
  let confidence = 100;

  // CRITICAL FIELD EXTRACTION (major deductions)
  // Parser must extract email and name to be considered reliable
  if (!resume.personalInfo?.email) {
    confidence -= 15; // Critical field missing
  }
  if (!resume.personalInfo?.fullName) {
    confidence -= 15; // Critical field missing
  }

  // SECTION DETECTION SUCCESS (per section)
  // Did parser successfully detect and extract each major section?
  if (!resume.experience || resume.experience.length === 0) {
    confidence -= 10; // Section detection failed
  }
  if (!resume.education || resume.education.length === 0) {
    confidence -= 10; // Section detection failed
  }
  if (!resume.skills || resume.skills.length === 0) {
    confidence -= 8; // Section detection failed
  }

  // DATA COMPLETENESS WITHIN SECTIONS (minor deductions)
  // If section was detected, but entries are malformed
  if (resume.experience) {
    for (const exp of resume.experience) {
      // Incomplete experience entry structure
      if (exp.company && !exp.position) confidence -= 2;
      if (exp.position && !exp.company) confidence -= 2;
    }
  }

  // EXTRACTION QUALITY (bonus for clean parsing)
  if (resume.personalInfo?.phone) confidence += 2; // Bonus for additional field
  if (resume.personalInfo?.profileUrl) confidence += 2; // Bonus for additional field

  // Clamp score between 40 and 100
  // Minimum 40% confidence to be usable
  return Math.max(40, Math.min(100, confidence));
};
