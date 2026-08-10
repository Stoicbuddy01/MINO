import type { CoverLetterPayload } from '../types/auto-apply.types';
import { aiGateway } from '../../../platform/ai/gateway/ai.gateway';
import { logger } from '@shared/logger';

const coverLetterStore = new Map<string, CoverLetterPayload[]>();

export class CoverLetterEngine {
  /**
   * Generate a personalized, role-specific cover letter using AI Platform.
   */
  public async generate(
    candidateId: string,
    jobId: string,
    companyName: string,
    roleTitle: string
  ): Promise<CoverLetterPayload> {
    logger.info(`[CoverLetterEngine] Generating cover letter for ${roleTitle} at ${companyName}`);

    const storeKey = `${candidateId}_${jobId}`;
    const existing = coverLetterStore.get(storeKey) || [];
    const version = existing.length + 1;

    const prompt = `Write a concise, professional cover letter for a ${roleTitle} role at ${companyName}. 
The letter should be 3 short paragraphs, highlight technical skills, enthusiasm for the company, and end with a call to action. 
Keep it under 280 words. Do not include date or address headers.`;

    let letterText = `Dear Hiring Manager at ${companyName},\n\nI am excited to apply for the ${roleTitle} position. My engineering background and experience with modern web technologies align strongly with this role. I have a proven track record of shipping production-grade systems and thrive in fast-paced, collaborative environments.\n\nI am particularly drawn to ${companyName} because of its commitment to innovation and impact. I believe my skills in TypeScript, React, and distributed systems would allow me to contribute meaningfully from day one.\n\nThank you for considering my application. I look forward to discussing how I can contribute to your team.\n\nSincerely,\nThe Candidate`;

    try {
      const result = await aiGateway.generateText(prompt);
      if (result.text && result.text.length > 100) {
        letterText = result.text;
      }
    } catch (err: any) {
      logger.warn(`[CoverLetterEngine] AI fallback for job ${jobId}: ${err.message}`);
    }

    const payload: CoverLetterPayload = {
      jobId,
      companyName,
      roleTitle,
      candidateId,
      text: letterText,
      version,
      generatedAt: new Date().toISOString(),
    };

    existing.push(payload);
    coverLetterStore.set(storeKey, existing);
    return payload;
  }

  /**
   * Get cover letter history for a job
   */
  public getHistory(candidateId: string, jobId: string): CoverLetterPayload[] {
    return coverLetterStore.get(`${candidateId}_${jobId}`) || [];
  }
}

export const coverLetterEngine = new CoverLetterEngine();
