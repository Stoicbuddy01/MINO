import { PersonalInfoSection } from './sections/PersonalInfoSection';
import { ExperienceSection } from './sections/ExperienceSection';
import { EducationSection } from './sections/EducationSection';
import { SkillsSection } from './sections/SkillsSection';
import { ProjectsSection } from './sections/ProjectsSection';
import { CertificationsSection } from './sections/CertificationsSection';
import { TemplateSection } from './sections/TemplateSection';
import { AtsSection } from './sections/AtsSection';
import { TailoringSection } from './sections/TailoringSection';

export interface SectionConfig {
  id: string;
  title: string;
  component: React.ComponentType<any>;
}

export const SECTION_REGISTRY: Record<string, SectionConfig> = {
  personalInfo: {
    id: 'personalInfo',
    title: 'Personal Info',
  component: PersonalInfoSection,
  },
  experience: {
    id: 'experience',
    title: 'Work Experience',
    component: ExperienceSection,
  },
  education: {
    id: 'education',
    title: 'Education',
    component: EducationSection,
  },
  skills: {
    id: 'skills',
    title: 'Skills',
    component: SkillsSection,
  },
  projects: {
    id: 'projects',
    title: 'Projects',
    component: ProjectsSection,
  },
  certifications: {
    id: 'certifications',
    title: 'Certifications',
    component: CertificationsSection,
  },
  template: {
    id: 'template',
    title: 'Templates',
    component: TemplateSection,
  },
  ats: {
    id: 'ats',
    title: 'ATS Analyzer',
    component: AtsSection,
  },
  tailoring: {
    id: 'tailoring',
    title: 'AI Tailoring',
    component: TailoringSection,
  },
};
