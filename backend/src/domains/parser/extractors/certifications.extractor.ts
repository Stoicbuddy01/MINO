import type { Certification } from '@shared-types/resume';

export const extractCertifications = (
  sectionContent: string,
  warnings: string[] = []
): { data: Certification[]; warnings: string[] } => {
  const certifications: Certification[] = [];
  const newWarnings = [...warnings];

  // Certifications extraction placeholder
  // Would parse certification titles and issuers
  // For now, return empty (optional section)

  return { data: certifications, warnings: newWarnings };
};
