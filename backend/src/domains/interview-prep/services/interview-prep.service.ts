import type { Resume } from '@shared-types/resume';
import crypto from 'crypto';
import { aiChainService } from '@domains/ai/services/ai-chain.service';
import { buildRoleAlignmentPrompt } from '../prompts/interview-prep.prompt';
import { interviewPrepPromptRegistry, InterviewPrepPromptRegistry } from '../prompts/interview-prep-prompt.registry';
import { interviewPrepResponseValidator } from '../validators/interview-prep.validator';
import { InterviewPrepReport } from '../models/interview-prep-report.model';
import { IInterviewPrepReportDocument, IQuestion } from '../types/interview-prep.types';
import { logger } from '@shared/logger';

export class InterviewPrepService {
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
   * Searches the database for an existing Interview Prep report matching the
   * resumeId, jobDescriptionHash, and resumeHash.
   */
  public async getCachedReport(
    resumeId: string,
    jdHash: string,
    resumeHash: string,
    questionsGenerated?: boolean
  ): Promise<IInterviewPrepReportDocument | null> {
    const query: any = { resumeId, jobDescriptionHash: jdHash, resumeHash };
    if (questionsGenerated !== undefined) {
      query.questionsGenerated = questionsGenerated;
    }
    return InterviewPrepReport.findOne(query);
  }

  /**
   * Classifies alignment between resume and job description using the AI Provider Chain.
   */
  public async classifyAlignment(
    resume: Resume,
    jobDescription: string
  ): Promise<{ alignment: 'HIGH_ALIGNMENT' | 'MEDIUM_ALIGNMENT' | 'LOW_ALIGNMENT', confidence: number, reason: string, provider: string, model: string }> {
    const prompt = buildRoleAlignmentPrompt(resume, jobDescription);

    logger.info('[Interview Prep Service] Starting AI role alignment classification');

    const chainResult = await aiChainService.execute(
      (provider) => provider.generateJSON(prompt, { temperature: 0.1 }),
      { context: 'interview-prep.classify' }
    );

    const validated = interviewPrepResponseValidator.validateAlignmentResponse(chainResult.data);

    return {
      ...validated,
      provider: chainResult.provider,
      model: chainResult.model
    };
  }

  /**
   * Generates interview preparation questions via the AI Provider Chain, validates them,
   * and returns the full result along with the provider, model, and prompt version.
   */
  public async generate(
    resume: Resume,
    jobDescription: string,
    forceGenerate: boolean = false
  ): Promise<{
    result: {
      technicalQuestions: IQuestion[];
      resumeQuestions: IQuestion[];
      behavioralQuestions: IQuestion[];
      transitionQuestions: IQuestion[];
      alignment: 'HIGH_ALIGNMENT' | 'MEDIUM_ALIGNMENT' | 'LOW_ALIGNMENT';
      confidence: number;
      reason: string;
      roleMismatch: boolean;
      message?: string | null;
      questionsGenerated: boolean;
      generationMode: 'NORMAL' | 'TRANSITION';
    };
    provider: string;
    model: string;
    promptVersion: string;
  }> {
    // 1. Analyze role alignment
    const alignmentResult = await this.classifyAlignment(resume, jobDescription);

    const isLow = alignmentResult.alignment === 'LOW_ALIGNMENT';
    const generationMode = (alignmentResult.alignment === 'HIGH_ALIGNMENT') ? 'NORMAL' : 'TRANSITION';

    if (isLow && !forceGenerate) {
      logger.warn('[Interview Prep Service] Low alignment detected. Skipping question generation.', {
        reason: alignmentResult.reason,
        confidence: alignmentResult.confidence
      });
      return {
        result: {
          alignment: 'LOW_ALIGNMENT',
          confidence: alignmentResult.confidence,
          reason: alignmentResult.reason,
          roleMismatch: true,
          message: "The selected job description appears significantly different from the candidate's current background.",
          questionsGenerated: false,
          generationMode: 'TRANSITION',
          technicalQuestions: [],
          resumeQuestions: [],
          behavioralQuestions: [],
          transitionQuestions: []
        },
        provider: alignmentResult.provider,
        model: alignmentResult.model,
        promptVersion: '1.0.0'
      };
    }

    // 2. High/Medium/Low alignment: generate questions
    const { prompt, version } = interviewPrepPromptRegistry.getPrompt(
      InterviewPrepPromptRegistry.CURRENT_VERSION,
      resume,
      jobDescription,
      alignmentResult.alignment
    );

    logger.info('[Interview Prep Service] Starting AI generation via provider chain', {
      promptVersion: version,
      alignment: alignmentResult.alignment,
      generationMode
    });

    const chainResult = await aiChainService.execute(
      (provider) => provider.generateJSON(prompt, { temperature: 0.2 }),
      { context: 'interview-prep.generate' }
    );

    const raw = chainResult.data;

    logger.info('[Interview Prep Service] AI response received', {
      provider: chainResult.provider,
      model: chainResult.model,
      promptVersion: version,
    });

    const validated = interviewPrepResponseValidator.validate(raw);

    let behavioralQuestions = validated.behavioralQuestions;
    let transitionQuestions = validated.transitionQuestions;

    if (alignmentResult.alignment === 'HIGH_ALIGNMENT') {
      // HIGH_ALIGNMENT: behavioralQuestions > 0, transitionQuestions = 0
      behavioralQuestions = [...behavioralQuestions, ...transitionQuestions];
      transitionQuestions = [];
    } else {
      // MEDIUM_ALIGNMENT & LOW_ALIGNMENT: behavioralQuestions = 0, transitionQuestions > 0
      transitionQuestions = [...transitionQuestions, ...behavioralQuestions];
      behavioralQuestions = [];
    }

    return {
      result: {
        alignment: alignmentResult.alignment,
        confidence: alignmentResult.confidence,
        reason: alignmentResult.reason,
        roleMismatch: isLow ? true : false,
        message: isLow ? "The selected job description appears significantly different from the candidate's current background." : null,
        questionsGenerated: true,
        generationMode,
        technicalQuestions: validated.technicalQuestions,
        resumeQuestions: validated.resumeQuestions,
        behavioralQuestions,
        transitionQuestions
      },
      provider: chainResult.provider,
      model: chainResult.model,
      promptVersion: version,
    };
  }
}

export const interviewPrepService = new InterviewPrepService();
export default interviewPrepService;
