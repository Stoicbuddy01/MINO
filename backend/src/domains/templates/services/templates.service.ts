import type { Resume } from '@shared-types/resume';
import { renderModernTemplate } from '../layouts/modern.template';
import { renderAtsClassic } from '../layouts/ats-classic.template';
import { renderAtsProfessional } from '../layouts/ats-professional.template';
import { renderSoftwareEngineerPro } from '../layouts/software-engineer-pro.template';
import { renderFrontendDeveloper } from '../layouts/frontend-developer.template';
import { renderStudentFresher } from '../layouts/student-fresher.template';
import { renderDataAnalyst } from '../layouts/data-analyst.template';
import { renderExecutiveLeadership } from '../layouts/executive-leadership.template';
import { renderMinimalPremium } from '../layouts/minimal-premium.template';

export interface TemplateMetadata {
  id: string;
  name: string;
  description: string;
  recommendedFor: string[];
  recommendedExperienceLevel: string[];
  atsFriendly: boolean;
  atsCompatibility: 'High' | 'Moderate';
  templateVersion: string;
}

export class TemplatesService {
  private templates: TemplateMetadata[] = [
    {
      id: 'ats-professional',
      name: 'ATS Professional',
      description: 'Sleek, contemporary design with strong typography and clean spacing. Best for most job seekers.',
      recommendedFor: ['General Business', 'Operations', 'Project Management', 'Consulting'],
      recommendedExperienceLevel: ['Entry Level', 'Mid Level', 'Senior'],
      atsFriendly: true,
      atsCompatibility: 'High',
      templateVersion: '1.0.0',
    },
    {
      id: 'ats-classic',
      name: 'ATS Classic',
      description: 'Traditional, single-column design using Times New Roman. Highly readable and standard.',
      recommendedFor: ['Finance', 'Legal', 'Academia', 'Government', 'Corporate'],
      recommendedExperienceLevel: ['Student', 'Entry Level', 'Mid Level', 'Senior'],
      atsFriendly: true,
      atsCompatibility: 'High',
      templateVersion: '1.0.0',
    },
    {
      id: 'software-engineer-pro',
      name: 'Software Engineer Pro',
      description: 'Optimized for technical and software engineering roles. Showcases projects and languages prominently.',
      recommendedFor: ['Software Engineer', 'Backend Developer', 'Full Stack Developer', 'DevOps'],
      recommendedExperienceLevel: ['Student', 'Entry Level', 'Mid Level'],
      atsFriendly: true,
      atsCompatibility: 'High',
      templateVersion: '1.0.0',
    },
    {
      id: 'frontend-developer',
      name: 'Frontend Developer',
      description: 'Creative and design-forward layout with refined typography and indigo accents. Ideal for frontend and UX roles.',
      recommendedFor: ['Frontend Developer', 'UI/UX Designer', 'Product Designer', 'Mobile Developer'],
      recommendedExperienceLevel: ['Entry Level', 'Mid Level', 'Senior'],
      atsFriendly: true,
      atsCompatibility: 'High',
      templateVersion: '1.0.0',
    },
    {
      id: 'student-fresher',
      name: 'Student / Fresher',
      description: 'Highlights education, coursework, and personal projects first. Tailored for graduates.',
      recommendedFor: ['Recent Graduate', 'Intern', 'Student', 'Entry Level'],
      recommendedExperienceLevel: ['Student', 'Entry Level'],
      atsFriendly: true,
      atsCompatibility: 'High',
      templateVersion: '1.0.0',
    },
    {
      id: 'data-analyst',
      name: 'Data Analyst',
      description: 'Highlights analytical tools, databases, certifications, and quantitative accomplishments.',
      recommendedFor: ['Data Analyst', 'Data Scientist', 'Business Intelligence', 'Data Engineer'],
      recommendedExperienceLevel: ['Entry Level', 'Mid Level', 'Senior'],
      atsFriendly: true,
      atsCompatibility: 'High',
      templateVersion: '1.0.0',
    },
    {
      id: 'executive-leadership',
      name: 'Executive / Leadership',
      description: 'Elegant serif headings paired with clean body copy. Highlight high-impact achievements and leadership scope.',
      recommendedFor: ['Manager', 'Director', 'VP', 'C-Level Executive'],
      recommendedExperienceLevel: ['Senior', 'Executive'],
      atsFriendly: true,
      atsCompatibility: 'High',
      templateVersion: '1.0.0',
    },
    {
      id: 'minimal-premium',
      name: 'Minimal Premium',
      description: 'Spacious, elegant, ultra-clean black and white design with a premium hierarchical feel.',
      recommendedFor: ['Product Manager', 'Consultant', 'Designer', 'Senior Professional'],
      recommendedExperienceLevel: ['Mid Level', 'Senior', 'Executive'],
      atsFriendly: true,
      atsCompatibility: 'High',
      templateVersion: '1.0.0',
    },
  ];

  /**
   * Lists available resume templates.
   */
  public getTemplates(): TemplateMetadata[] {
    return this.templates;
  }

  /**
   * Renders the specified template with the given Resume JSON.
   */
  public renderTemplate(id: string, resume: Resume): string {
    const templateId = id || resume.template || 'ats-professional';
    switch (templateId) {
      case 'ats-classic':
        return renderAtsClassic(resume);
      case 'modern':
        return renderModernTemplate(resume);
      case 'ats-professional':
        return renderAtsProfessional(resume);
      case 'software-engineer-pro':
        return renderSoftwareEngineerPro(resume);
      case 'frontend-developer':
        return renderFrontendDeveloper(resume);
      case 'student-fresher':
        return renderStudentFresher(resume);
      case 'data-analyst':
        return renderDataAnalyst(resume);
      case 'executive-leadership':
        return renderExecutiveLeadership(resume);
      case 'minimal-premium':
        return renderMinimalPremium(resume);
      default:
        return renderAtsProfessional(resume);
    }
  }
}

export const templatesService = new TemplatesService();
export default templatesService;

