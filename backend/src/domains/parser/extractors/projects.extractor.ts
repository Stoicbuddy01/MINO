import type { Project } from '@shared-types/resume';

export const extractProjects = (
  sectionContent: string,
  warnings: string[] = []
): { data: Project[]; warnings: string[] } => {
  const projects: Project[] = [];
  const newWarnings = [...warnings];

  // Projects extraction is complex - placeholder for now
  // Projects would require similar parsing to experience
  // For now, return empty but don't warn (optional section)

  return { data: projects, warnings: newWarnings };
};
