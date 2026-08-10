import type { Resume } from '@shared-types/resume';
import crypto from 'crypto';
import { aiChainService } from '@domains/ai/services/ai-chain.service';
import { atsAiAnalyzerService } from '@domains/ats/services/ats-ai-analyzer.service';
import { atsCacheService } from '@domains/ats/services/ats-cache.service';
import { atsService } from '@domains/ats/services/ats.service';
import { atsMatcherService } from '@domains/ats/services/ats-matcher.service';
import { tailoringPromptRegistry, TailoringPromptRegistry } from '../prompts/tailoring-prompt.registry';
import { tailoringSafetyValidator } from '../validators/tailoring.validator';
import { TailoringReport } from '../models/tailoring-report.model';
import { ITailoringResult, ITailoringReportDocument } from '../types/tailoring.types';
import { logger } from '@shared/logger';

export interface ITailoringGenerateResult {
  result: ITailoringResult;
  provider: string;
  model: string;
  promptVersion: string;
}

export class TailoringService {
  /**
   * Generates a SHA-256 hash based on content-bearing resume fields.
   */
  public generateResumeHash(resume: Resume): string {
    const normalizedResume = {
      summary: resume.personalInfo?.summary || (resume as any).summary || '',
      experience: (resume.experience || []).map((exp) => ({
        company: exp.company || '',
        position: exp.position || '',
        bullets: (exp.bullets || []).map((b) => b.text || ''),
      })),
      projects: (resume.projects || []).map((proj) => ({
        title: proj.title || '',
        description: proj.description || '',
        bullets: proj.bullets || [],
      })),
    };
    return crypto.createHash('sha256').update(JSON.stringify(normalizedResume)).digest('hex');
  }

  /**
   * Generates a SHA-256 hash based on normalized Job Description text.
   */
  public generateJobDescriptionHash(jd: string): string {
    const normalizedJd = (jd || '')
      .toLowerCase()
      .replace(/\s+/g, ' ')
      .trim();
    return crypto.createHash('sha256').update(normalizedJd).digest('hex');
  }

  /**
   * Searches the database for an existing Tailoring report matching the
   * resumeId, jobDescriptionHash, and resumeHash.
   */
  public async getCachedReport(
    resumeId: string,
    jdHash: string,
    resumeHash: string
  ): Promise<ITailoringReportDocument | null> {
    return TailoringReport.findOne({ resumeId, jobDescriptionHash: jdHash, resumeHash });
  }

  /**
   * Generates tailored suggestions via the AI Provider Chain, validates them,
   * builds in-memory tailored resume for scoring, then returns the full result
   * along with the provider and model that succeeded.
   */
  public async generate(
    resume: Resume,
    jobDescription: string,
    _userId: string
  ): Promise<ITailoringGenerateResult> {
    const { prompt, version } = tailoringPromptRegistry.getPrompt(
      TailoringPromptRegistry.CURRENT_VERSION,
      resume,
      jobDescription
    );

    logger.info('[Tailoring Service] Starting AI tailoring generation via provider chain', {
      promptVersion: version,
    });

    // ── AI Provider Chain Call ─────────────────────────────────────────────────
    // The chain handles primary → fallback based on failure classification.
    // Validation errors will surface immediately without attempting fallback.
    const chainResult = await aiChainService.execute(
      (provider) => provider.generateJSON(prompt, { temperature: 0.1 }),
      { context: 'tailoring.generate' }
    );

    const raw = chainResult.data;

    logger.info('[Tailoring Service] AI response received', {
      provider: chainResult.provider,
      model: chainResult.model,
      promptVersion: version,
    });

    // ── Validate & Sanitize AI Response ───────────────────────────────────────
    // Validator reconstructs missing `original` fields from resume source data.
    // This is an application-layer operation — errors here are NOT provider failures.
    const validated = tailoringSafetyValidator.validate(raw, resume);

    // ── 1. Before-Score Calculation ────────────────────────────────────────────
    let beforeScore = 0;
    const jdHash = this.generateJobDescriptionHash(jobDescription);
    const cachedAts = await atsCacheService.getCachedReport((resume as any)._id, jdHash);

    if (cachedAts) {
      beforeScore = cachedAts.atsScore;
      logger.info('[Tailoring Service] Reused cached ATS score for beforeScore', { beforeScore });
    } else {
      logger.info('[Tailoring Service] Cache miss — calling ATS V2 for beforeScore');
      beforeScore = await this.getAtsScore(resume, jobDescription);
    }

    // ── 2. Zero-Change Optimization ────────────────────────────────────────────
    if (validated.changes.length === 0) {
      logger.info('[Tailoring Service] Zero changes suggested — skipping afterScore calculation');
      validated.tailoringScore = {
        beforeScore,
        afterScore: beforeScore,
        improvement: 0,
      };
      return { result: validated, provider: chainResult.provider, model: chainResult.model, promptVersion: version };
    }

    // ── 3. In-Memory Tailored Resume ───────────────────────────────────────────
    const tailoredResume: Resume = JSON.parse(JSON.stringify(resume));
    if (validated.tailoredSummary) {
      if ((tailoredResume as any).personalInfo) {
        (tailoredResume as any).personalInfo.summary = validated.tailoredSummary;
      }
      (tailoredResume as any).summary = validated.tailoredSummary;
    }

    for (const ec of validated.experienceChanges) {
      const exp = (tailoredResume.experience || []).find((e) => e._id === ec.experienceId);
      if (exp) {
        const bullet = (exp.bullets || []).find((b) => b._id === ec.bulletId);
        if (bullet) bullet.text = ec.suggested;
      }
    }

    for (const pc of validated.projectChanges) {
      const proj = (tailoredResume.projects || []).find((p) => p._id === pc.projectId);
      if (proj) proj.description = pc.suggested;
    }

    // ── 4. After-Score Calculation ─────────────────────────────────────────────
    logger.info('[Tailoring Service] Running ATS V2 on in-memory tailored resume');
    const afterScore = await this.getAtsScore(tailoredResume, jobDescription);

    validated.tailoringScore = {
      beforeScore,
      afterScore,
      improvement: Math.max(0, afterScore - beforeScore),
    };

    return {
      result: validated,
      provider: chainResult.provider,
      model: chainResult.model,
      promptVersion: version,
    };
  }

  /**
   * Helper: fetch ATS score with graceful fallback to local programmatic scoring.
   */
  private async getAtsScore(resume: Resume, jobDescription: string): Promise<number> {
    try {
      const analysis = await atsAiAnalyzerService.analyzeWithAI(resume, jobDescription);
      return analysis.result.atsScore;
    } catch (aiError: any) {
      logger.warn('[Tailoring Service] AI ATS scoring failed — falling back to local scoring', {
        error: aiError.message,
      });

      const resumeSkills = [
        ...(resume.skills || []).flatMap((cat) => cat.skills || []),
        ...(resume.experience || []).flatMap((exp) => exp.technologies || []),
        ...(resume.projects || []).flatMap((proj) => proj.technologies || []),
      ].filter(Boolean);

      const localAnalysis = atsService.analyzeLocal(resume as any, jobDescription);
      const matchResult = atsMatcherService.computeReport(
        resume as any,
        resumeSkills,
        localAnalysis.requiredSkills,
        localAnalysis.preferredSkills,
        [],
        localAnalysis.experienceRating,
        localAnalysis.projectRating,
        localAnalysis.annotations
      );

      return matchResult.atsScore;
    }
  }
}

export const tailoringService = new TailoringService();
export default tailoringService;
