import type { Resume, Experience, Education, SkillCategory, Project, Certification } from '@shared-types/resume';
import { extractPersonalInfo } from '../extractors/personalInfo.extractor';
import { extractExperience } from '../extractors/experience.extractor';
import { extractEducation } from '../extractors/education.extractor';
import { extractSkills } from '../extractors/skills.extractor';
import { extractProjects } from '../extractors/projects.extractor';
import { extractCertifications } from '../extractors/certifications.extractor';
import { DetectedSection } from './detect-sections';

export interface PartialResume extends Partial<Resume> {
  personalInfo: any;
  experience: Experience[];
  education: Education[];
  skills: SkillCategory[];
}

export const extractStructuredStage = (
  rawContent: string,
  sections: DetectedSection[] = [],
  warnings: string[] = []
): Partial<Resume> => {
  let currentWarnings = [...warnings];

  // Extract personal info from header (first section or raw content start)
  const headerContent = sections.length > 0 ? sections[0].rawContent : rawContent.split('\n').slice(0, 10).join('\n');
  const { data: personalInfo, warnings: personalWarnings } = extractPersonalInfo(headerContent, currentWarnings);
  currentWarnings = personalWarnings;

  // Extract each section using isolated extractors
  let experience: Experience[] = [];
  let education: Education[] = [];
  let skills: SkillCategory[] = [];
  let projects: Project[] = [];
  let certifications: Certification[] = [];

  for (const section of sections) {
    const sectionContent = section.rawContent;

    switch (section.sectionType) {
      case 'experience': {
        const { data, warnings: expWarnings } = extractExperience(sectionContent, currentWarnings);
        experience = data;
        currentWarnings = expWarnings;
        break;
      }
      case 'education': {
        const { data, warnings: eduWarnings } = extractEducation(sectionContent, currentWarnings);
        education = data;
        currentWarnings = eduWarnings;
        break;
      }
      case 'skills': {
        const { data, warnings: skillWarnings } = extractSkills(sectionContent, currentWarnings);
        skills = data;
        currentWarnings = skillWarnings;
        break;
      }
      case 'projects': {
        const { data, warnings: projWarnings } = extractProjects(sectionContent, currentWarnings);
        projects = data;
        currentWarnings = projWarnings;
        break;
      }
      case 'certifications': {
        const { data, warnings: certWarnings } = extractCertifications(sectionContent, currentWarnings);
        certifications = data;
        currentWarnings = certWarnings;
        break;
      }
    }
  }

  const resume: Partial<Resume> = {
    personalInfo,
    experience,
    education,
    skills,
    projects: projects.length > 0 ? projects : undefined,
    certifications: certifications.length > 0 ? certifications : undefined,
  };

  return resume;
};
