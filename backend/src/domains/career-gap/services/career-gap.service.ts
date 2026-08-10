import type { Resume } from '@shared-types/resume';
import crypto from 'crypto';
import { getAIProvider } from '@domains/ai/providers/ai-provider.factory';
import { extractResumeSkillProfile, extractSkillsFromText } from '../../../constants/skills';
import { careerGapPromptRegistry, CareerGapPromptRegistry } from '../prompts/career-gap-prompt.registry';
import { careerGapResponseValidator } from '../validators/career-gap.validator';
import { CareerGapReport } from '../models/career-gap-report.model';
import { ICareerGapResult, ICareerGapReportDocument, ICareerGoal } from '../types/career-gap.types';
import { logger } from '@shared/logger';

export class CareerGapService {
  /**
   * Generates a SHA-256 hash based on content-bearing resume fields.
   */
  public generateResumeHash(resume: Resume): string {
    const normalizedResume = {
      summary: resume.personalInfo?.summary || resume.summary || '',
      experience: (resume.experience || []).map((exp) => ({
        company: exp.company || '',
        position: exp.position || '',
        bullets: (exp.bullets || []).map((b) => b.text || ''),
      })),
      skills: (resume.skills || []).map((sk) => ({
        name: sk.name || '',
        skills: sk.skills || [],
      })),
    };
    return crypto.createHash('sha256').update(JSON.stringify(normalizedResume)).digest('hex');
  }

  /**
   * Generates a SHA-256 hash based on normalized career goal parameters.
   */
  public generateCareerGoalHash(goal: ICareerGoal): string {
    const serialized = JSON.stringify({
      targetRole: (goal.targetRole || '').toLowerCase().replace(/\s+/g, ' ').trim(),
      targetCompany: (goal.targetCompany || '').toLowerCase().trim(),
      timelineMonths: goal.timelineMonths || 0,
    });
    return crypto.createHash('sha256').update(serialized).digest('hex');
  }

  /**
   * Searches the database for an existing Career Gap report.
   */
  public async getCachedReport(resumeId: string, goalHash: string, resumeHash: string): Promise<ICareerGapReportDocument | null> {
    return CareerGapReport.findOne({ resumeId, careerGoalHash: goalHash, resumeHash });
  }

  /**
   * Generates the career gap analysis report.
   */
  public async generateReport(resume: Resume, careerGoal: ICareerGoal, userId: string): Promise<ICareerGapResult> {
    // 1. REUSE ATS V2 for skill profiles & target role tech signal extraction
    const resumeSkillsProfile = extractResumeSkillProfile(resume);
    const resumeSkills = resumeSkillsProfile.allSkills; // extracted skills (known + discovered)

    const roleTechSignals = extractSkillsFromText(careerGoal.targetRole); // extracted signals from target role name

    // 2. Fetch Prompt context from registry
    const provider = getAIProvider();
    const promptRegistry = careerGapPromptRegistry;
    const { prompt, version } = promptRegistry.getPrompt(
      CareerGapPromptRegistry.CURRENT_VERSION,
      resume,
      careerGoal,
      resumeSkills,
      roleTechSignals
    );

    // 3. Invoke LLM Provider
    logger.info('[Career Gap] Requesting AI Gap analysis completion', {
      provider: provider.name,
      model: provider.model,
      promptVersion: version,
    });

    let raw: any;
    try {
      raw = await provider.generateJSON(prompt, { temperature: 0.2 });
    } catch (error: any) {
      logger.warn('[Career Gap] Generation failed, retrying with temperature 0.0...', { error: error.message });
      raw = await provider.generateJSON(prompt, { temperature: 0.0 });
    }

    return careerGapResponseValidator.validate(raw);
  }
}

export const careerGapService = new CareerGapService();
export default careerGapService;
