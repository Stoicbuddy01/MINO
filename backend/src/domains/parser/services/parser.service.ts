import { extractStage } from '../pipeline/extract';
import { normalizeStage } from '../pipeline/normalize';
import { detectSectionsStage } from '../pipeline/detect-sections';
import { extractStructuredStage } from '../pipeline/extract-structured';
import { scoreConfidenceStage } from '../pipeline/score-confidence';
import { finalizeStage } from '../pipeline/finalize';
import { resumeJsonSchema } from '@shared/validators/resume.validator';
import { logger } from '@shared/logger';
import type { Resume } from '@shared-types/resume';

export interface ParserMetadata {
  source: string;
  parsingConfidence: number;
  warnings: string[];
}

export interface ParseResult {
  resumeData: Resume;
  metadata: ParserMetadata;
  _debug?: any; // Development only
}

export const parserService = {
  async parseFile(fileBuffer: Buffer, mimeType: string, debug = false): Promise<ParseResult> {
    const warnings: string[] = [];
    const debugSnapshots: any[] = [];

    try {
      logger.debug('Parser: Starting extraction stage');
      const extracted = await extractStage(fileBuffer, mimeType);
      if (debug) debugSnapshots.push({ stage: 'extract', textLength: extracted.text.length });

      logger.debug('Parser: Starting normalize stage');
      const normalized = normalizeStage(extracted.text);
      if (debug) debugSnapshots.push({ stage: 'normalize', textLength: normalized.length });

      logger.debug('Parser: Starting detect-sections stage');
      const sections = detectSectionsStage(normalized);
      if (debug) debugSnapshots.push({ stage: 'sections', count: sections.length, types: sections.map(s => s.sectionType) });

      logger.debug('Parser: Starting extract-structured stage');
      const partialResume = extractStructuredStage(normalized, sections, warnings);
      if (debug) debugSnapshots.push({ stage: 'structured', hasPersonalInfo: !!partialResume.personalInfo?.email });

      logger.debug('Parser: Starting score-confidence stage');
      const confidence = scoreConfidenceStage(partialResume, sections.length);
      if (debug) debugSnapshots.push({ stage: 'scored', confidence });

      logger.debug('Parser: Starting finalize stage');
      let resume = finalizeStage(partialResume, confidence, warnings);

      // Generate ID before validation
      resume._id = `resume_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      resume.userId = '';

      // Validate final Resume JSON
      logger.debug('Parser: Validating output Resume JSON');
      const validated = resumeJsonSchema.parse(resume) as Resume;

      logger.info(`Parser: Successfully parsed resume with ${confidence}% confidence`);

      const result: ParseResult = {
        resumeData: validated,
        metadata: {
          source: 'upload',
          parsingConfidence: confidence,
          warnings,
        },
      };

      if (debug) {
        result._debug = debugSnapshots;
      }

      return result;
    } catch (error) {
      logger.error('Parser: Failed to parse file', error);

      const message = error instanceof Error ? error.message : String(error);
      const parseError = new Error(`Failed to parse resume: ${message}`);
      throw parseError;
    }
  },
};
