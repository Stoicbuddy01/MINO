import type { Resume } from '@shared-types/resume';
import { logger } from '@shared/logger';
import { atsLocalAnalyzerService } from './ats-local-analyzer.service';
import { atsAiAnalyzerService } from './ats-ai-analyzer.service';
import { extractSkillsFromText, extractResumeSkillProfile } from '../../../constants/skills';

export interface ICompactAtsContext {
  skills: string[];
  experienceSummary: string[];
  projects: string[];
  certifications: string[];
}

export class AtsService {
  /**
   * Performs ATS analysis using the generic AI Provider infrastructure.
   * Returns normalized annotations, score, and breakdown from the AI response.
   * Throws on failure — the caller (controller) handles fallback to local.
   */
  public async analyzeWithAI(resume: Resume, jobDescription: string) {
    return atsAiAnalyzerService.analyzeWithAI(resume, jobDescription);
  }

  /**
   * Compiles only relevant, content-bearing parts of the Resume JSON
   * to save token usage and prevent sharing sensitive user parameters.
   */
  public buildCompactAtsContext(resume: Resume): ICompactAtsContext {
    const profile = extractResumeSkillProfile(resume);
    const skills = profile.allSkills;

    const experienceSummary = (resume.experience || []).map((exp) => {
      const bulletsText = (exp.bullets || [])
        .map((b) => b.text)
        .filter(Boolean)
        .join('; ');
      return `${exp.position || 'Role'} at ${exp.company || 'Company'}: ${exp.description || ''}. Details: ${bulletsText}`;
    });

    const projects = (resume.projects || []).map((p) => {
      const bulletsText = (p.bullets || []).filter(Boolean).join('; ');
      return `${p.title || 'Project'}: ${p.description || ''}. Tech: ${(p.technologies || []).join(', ')}. Details: ${bulletsText}`;
    });

    const certifications = (resume.certifications || []).map(
      (c) => `${c.title || 'Cert'} from ${c.issuer || 'Issuer'}`
    );

    return {
      skills,
      experienceSummary,
      projects,
      certifications,
    };
  }

  /**
   * Performs local deterministic analysis on resume.
   * No AI calls. Returns annotations and scoring data.
   * Used as fallback when Groq is unavailable or fails.
   */
  public analyzeLocal(resume: Resume, jobDescription: string = '') {
    const annotations = atsLocalAnalyzerService.analyzeResume(resume, jobDescription);

    // Extract skill requirements from job description using unified keyword matching
    const requiredSkills = extractSkillsFromText(jobDescription);
    const preferredSkills: string[] = [];

    // Calculate experience and project ratings based on annotations
    const experienceAnnotations = annotations.filter(a => a.elementType === 'bullet' && a.status !== 'green');
    const projectAnnotations = annotations.filter(a => a.elementType === 'project' && a.status !== 'green');

    const experienceRating = Math.max(3, 10 - (experienceAnnotations.length * 0.5));
    const projectRating = Math.max(3, 10 - (projectAnnotations.length * 0.5));

    return {
      annotations,
      requiredSkills,
      preferredSkills,
      experienceRating,
      projectRating,
    };
  }
}

export const atsService = new AtsService();
export default atsService;
