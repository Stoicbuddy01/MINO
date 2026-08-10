import { randomUUID } from 'crypto';
import { IQuestion } from '../types/interview-prep.types';

export const APPROVED_DOMAINS = [
  'react.dev',
  'typescriptlang.org',
  'developer.mozilla.org',
  'nodejs.org',
  'expressjs.com',
  'mongodb.com',
  'docs.docker.com',
  'git-scm.com',
  'html.spec.whatwg.org',
  'w3.org',
  'indeed.com'
];

export const TECH_REFERENCE_MAPPING: Record<string, { referenceName: string; referenceUrl: string }> = {
  react: { referenceName: 'React Documentation', referenceUrl: 'https://react.dev' },
  reactjs: { referenceName: 'React Documentation', referenceUrl: 'https://react.dev' },
  typescript: { referenceName: 'TypeScript Documentation', referenceUrl: 'https://www.typescriptlang.org/docs' },
  ts: { referenceName: 'TypeScript Documentation', referenceUrl: 'https://www.typescriptlang.org/docs' },
  javascript: { referenceName: 'MDN Web Docs - JavaScript', referenceUrl: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript' },
  js: { referenceName: 'MDN Web Docs - JavaScript', referenceUrl: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript' },
  nodejs: { referenceName: 'Node.js Documentation', referenceUrl: 'https://nodejs.org/docs/latest/api/' },
  node: { referenceName: 'Node.js Documentation', referenceUrl: 'https://nodejs.org/docs/latest/api/' },
  expressjs: { referenceName: 'Express.js Documentation', referenceUrl: 'https://expressjs.com' },
  express: { referenceName: 'Express.js Documentation', referenceUrl: 'https://expressjs.com' },
  mongodb: { referenceName: 'MongoDB Documentation', referenceUrl: 'https://www.mongodb.com/docs' },
  mongo: { referenceName: 'MongoDB Documentation', referenceUrl: 'https://www.mongodb.com/docs' },
  docker: { referenceName: 'Docker Documentation', referenceUrl: 'https://docs.docker.com' },
  git: { referenceName: 'Git Documentation', referenceUrl: 'https://git-scm.com/doc' },
  html: { referenceName: 'MDN Web Docs - HTML', referenceUrl: 'https://developer.mozilla.org/en-US/docs/Web/HTML' },
  css: { referenceName: 'MDN Web Docs - CSS', referenceUrl: 'https://developer.mozilla.org/en-US/docs/Web/CSS' },
  sql: { referenceName: 'MDN Web Docs - SQL', referenceUrl: 'https://developer.mozilla.org/en-US/docs/Glossary/SQL' },
  jwt: { referenceName: 'MDN Web Docs - Session Management', referenceUrl: 'https://developer.mozilla.org/en-US/docs/Web/Security/Session_management' },
  restapis: { referenceName: 'MDN Web Docs - REST', referenceUrl: 'https://developer.mozilla.org/en-US/docs/Glossary/REST' },
  restapi: { referenceName: 'MDN Web Docs - REST', referenceUrl: 'https://developer.mozilla.org/en-US/docs/Glossary/REST' },
  rest: { referenceName: 'MDN Web Docs - REST', referenceUrl: 'https://developer.mozilla.org/en-US/docs/Glossary/REST' }
};

export const BEHAVIORAL_REFERENCE_MAPPING: Record<string, { referenceName: string; referenceUrl: string }> = {
  starmethod: { referenceName: 'STAR Method Guide', referenceUrl: 'https://www.indeed.com/career-advice/interviewing/how-to-use-the-star-method-for-interview-questions' },
  star: { referenceName: 'STAR Method Guide', referenceUrl: 'https://www.indeed.com/career-advice/interviewing/how-to-use-the-star-method-for-interview-questions' },
  leadership: { referenceName: 'Indeed Career Guide - Leadership', referenceUrl: 'https://www.indeed.com/career-advice/career-development/leadership-skills' },
  teamwork: { referenceName: 'Indeed Career Guide - Teamwork', referenceUrl: 'https://www.indeed.com/career-advice/career-development/teamwork-skills' },
  conflictresolution: { referenceName: 'Indeed Career Guide - Conflict Resolution', referenceUrl: 'https://www.indeed.com/career-advice/career-development/conflict-resolution-skills' },
  conflict: { referenceName: 'Indeed Career Guide - Conflict Resolution', referenceUrl: 'https://www.indeed.com/career-advice/career-development/conflict-resolution-skills' },
  communication: { referenceName: 'Indeed Career Guide - Communication', referenceUrl: 'https://www.indeed.com/career-advice/career-development/communication-skills' }
};

export function validateReferenceUrl(urlStr: string | undefined | null): string | null {
  if (!urlStr) return null;
  try {
    const parsed = new URL(urlStr);
    if (parsed.protocol !== 'https:') return null;
    const hostname = parsed.hostname.toLowerCase();
    const matchesWhitelist = APPROVED_DOMAINS.some(domain => 
      hostname === domain || hostname.endsWith('.' + domain)
    );
    if (!matchesWhitelist) return null;
    return parsed.toString();
  } catch (err) {
    return null;
  }
}

export function normalizeTopic(topic: string): string {
  return topic
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')
    .trim();
}

export class InterviewPrepResponseValidator {
  public validate(raw: any): { 
    technicalQuestions: IQuestion[], 
    resumeQuestions: IQuestion[], 
    behavioralQuestions: IQuestion[],
    transitionQuestions: IQuestion[] 
  } {
    if (!raw || typeof raw !== 'object') {
      throw new Error('AI Response is not a valid JSON object');
    }

    const cleanQuestionArray = (arr: any, category: 'resume' | 'technical' | 'behavioral' | 'transition'): IQuestion[] => {
      if (!Array.isArray(arr)) return [];

      return arr.map((item: any) => {
        const questionText = typeof item.question === 'string' ? item.question.trim() : '';
        const targetTopic = typeof item.targetTopic === 'string' ? item.targetTopic.trim() : 'General';
        
        if (!questionText) return null;

        let sourceInfo: IQuestion['sourceInfo'];

        if (category === 'resume') {
          sourceInfo = {
            type: 'resume',
            referenceName: targetTopic ? targetTopic : 'Candidate Resume Experience',
            referenceUrl: null
          };
        } else {
          const normalized = normalizeTopic(targetTopic);
          const mapping = category === 'technical' 
            ? TECH_REFERENCE_MAPPING[normalized] 
            : BEHAVIORAL_REFERENCE_MAPPING[normalized];

          if (mapping) {
            const validUrl = validateReferenceUrl(mapping.referenceUrl);
            const validName = typeof mapping.referenceName === 'string' ? mapping.referenceName.trim() : '';

            if (validUrl && validName) {
              sourceInfo = {
                type: category === 'technical' ? 'jd' : 'standard',
                referenceName: validName,
                referenceUrl: validUrl
              };
            } else {
              sourceInfo = {
                type: category === 'technical' ? 'jd' : 'standard',
                referenceName: 'General Interview Preparation',
                referenceUrl: null
              };
            }
          } else {
            sourceInfo = {
              type: category === 'technical' ? 'jd' : 'standard',
              referenceName: 'General Interview Preparation',
              referenceUrl: null
            };
          }
        }

        const q: IQuestion = {
          id: randomUUID() as string,
          question: questionText,
          targetTopic,
          sourceInfo
        };
        return q;
      }).filter((q): q is IQuestion => q !== null);
    };

    const resumeQuestions = cleanQuestionArray(raw.resumeQuestions, 'resume');
    const technicalQuestions = cleanQuestionArray(raw.technicalQuestions, 'technical');
    const behavioralQuestions = cleanQuestionArray(raw.behavioralQuestions, 'behavioral');
    const transitionQuestions = cleanQuestionArray(raw.transitionQuestions, 'transition');

    return {
      resumeQuestions,
      technicalQuestions,
      behavioralQuestions,
      transitionQuestions
    };
  }

  public validateAlignmentResponse(raw: any): { alignment: 'HIGH_ALIGNMENT' | 'MEDIUM_ALIGNMENT' | 'LOW_ALIGNMENT', confidence: number, reason: string } {
    const defaultFallback = {
      alignment: 'LOW_ALIGNMENT' as const,
      confidence: 1.0,
      reason: 'Failed to parse alignment analysis or malformed response'
    };

    if (!raw || typeof raw !== 'object') {
      return defaultFallback;
    }

    const alignment = raw.alignment;
    const confidence = Number(raw.confidence);
    const reason = typeof raw.reason === 'string' ? raw.reason.trim() : '';

    if (
      (alignment === 'HIGH_ALIGNMENT' || alignment === 'MEDIUM_ALIGNMENT' || alignment === 'LOW_ALIGNMENT') &&
      !isNaN(confidence) &&
      confidence >= 0 &&
      confidence <= 1 &&
      reason !== ''
    ) {
      return { alignment, confidence, reason };
    }

    return defaultFallback;
  }
}

export const interviewPrepResponseValidator = new InterviewPrepResponseValidator();
export default interviewPrepResponseValidator;
