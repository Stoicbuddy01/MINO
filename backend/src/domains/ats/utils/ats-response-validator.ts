import { randomUUID } from 'crypto';
import { logger } from '@shared/logger';
import type { IAtsAnnotation, IScoreBreakdown } from '../models/ats-report.model';

// ─── Raw AI Response Shape ──────────────────────────────────────────────────

export interface IAiRawAnnotation {
  sectionId: string;
  elementId: string;
  elementType: string;
  status: string;
  category: string;
  reason: string;
  recommendation: string;
  priority: string;
  impactScore: number;
}

export interface IAiRawResponse {
  atsScore: number;
  scoreBreakdown: {
    skillCoverage: number;
    experienceRelevance: number;
    projectRelevance: number;
    resumeCompleteness: number;
    qualityScore: number;
  };
  matchedSkills: string[];
  missingSkills: string[];
  strengths: string[];
  weaknesses: string[];
  recommendations: string[];
  annotations: IAiRawAnnotation[];
}

// ─── Normalised Output (ready for DB + editor) ────────────────────────────────

export interface IAiAtsResult {
  atsScore: number;
  scoreBreakdown: IScoreBreakdown;
  matchedSkills: string[];
  missingSkills: string[];
  strengths: string[];
  weaknesses: string[];
  recommendations: string[];
  annotations: IAtsAnnotation[];
}

// ─── Category Map: AI prompt categories → UI categories ───────────────────────

const CATEGORY_MAP: Record<string, IAtsAnnotation['issueCategory']> = {
  weak_verb: 'verb',
  missing_metric: 'metrics',
  achievement_gap: 'metrics',
  weak_summary: 'content',
  weak_experience: 'content',
  weak_project: 'content',
  strong_bullet: 'content',
  strong_summary: 'content',
  missing_skill: 'keywords',
  keyword_gap: 'keywords',
  ats_formatting: 'formatting',
};

const VALID_STATUSES = new Set(['red', 'yellow', 'green']);
const VALID_PRIORITIES = new Set(['high', 'medium', 'low']);
const VALID_ELEMENT_TYPES = new Set(['bullet', 'skill', 'summary', 'experience', 'project', 'education']);

function isValidStatus(v: string): v is IAtsAnnotation['status'] {
  return VALID_STATUSES.has(v);
}

function isValidPriority(v: string): v is IAtsAnnotation['priority'] {
  return VALID_PRIORITIES.has(v);
}

function isValidElementType(v: string): v is IAtsAnnotation['elementType'] {
  return VALID_ELEMENT_TYPES.has(v);
}

// ─── Validation Heuristics ───────────────────────────────────────────────────

function validateRawResponse(raw: any): raw is IAiRawResponse {
  if (!raw || typeof raw !== 'object') {
    logger.warn('[ATS Validator] AI response is not a valid object');
    return false;
  }

  // 1. Validate top-level ATS Score
  if (typeof raw.atsScore !== 'number' || raw.atsScore < 0 || raw.atsScore > 100) {
    logger.warn('[ATS Validator] atsScore missing or out of range', { atsScore: raw.atsScore });
    return false;
  }

  // 2. Validate scoreBreakdown fields directly from the prompt response
  const breakdown = raw.scoreBreakdown;
  if (!breakdown || typeof breakdown !== 'object') {
    logger.warn('[ATS Validator] scoreBreakdown is missing or not an object');
    return false;
  }

  const requiredBreakdownFields = [
    'skillCoverage',
    'experienceRelevance',
    'projectRelevance',
    'resumeCompleteness',
    'qualityScore',
  ];

  for (const field of requiredBreakdownFields) {
    if (typeof breakdown[field] !== 'number' || breakdown[field] < 0) {
      logger.warn(`[ATS Validator] scoreBreakdown field "${field}" is missing or invalid`, { value: breakdown[field] });
      return false;
    }
  }

  // 3. Validate annotations is an array (allow it to be empty)
  if (!Array.isArray(raw.annotations)) {
    logger.warn('[ATS Validator] annotations field is not an array');
    return false;
  }

  // 4. Validate other arrays
  if (!Array.isArray(raw.missingSkills)) {
    logger.warn('[ATS Validator] missingSkills field is not an array');
    return false;
  }

  if (!Array.isArray(raw.strengths)) {
    logger.warn('[ATS Validator] strengths field is not an array');
    return false;
  }

  if (!Array.isArray(raw.weaknesses)) {
    logger.warn('[ATS Validator] weaknesses field is not an array');
    return false;
  }

  return true;
}

// ─── Normalisation ────────────────────────────────────────────────────────────

function normalizeAnnotation(raw: IAiRawAnnotation): IAtsAnnotation | null {
  const { sectionId, elementId, elementType, status, category, reason, recommendation, priority, impactScore } = raw;

  // Required field guards
  if (!sectionId || typeof sectionId !== 'string') return null;
  if (!elementId || typeof elementId !== 'string') return null;
  if (!reason || typeof reason !== 'string') return null;

  const normalizedStatus = isValidStatus(status) ? status : 'yellow';
  const normalizedPriority = isValidPriority(priority) ? priority : 'medium';
  const normalizedElementType = isValidElementType(elementType) ? elementType : 'bullet';
  const issueCategory: IAtsAnnotation['issueCategory'] = CATEGORY_MAP[category] ?? 'other';
  const normalizedImpactScore = typeof impactScore === 'number'
    ? Math.min(100, Math.max(0, Math.round(impactScore)))
    : 50;

  return {
    id: randomUUID(),
    elementId,
    elementType: normalizedElementType,
    sectionId,
    status: normalizedStatus,
    issueCategory,
    metadata: {
      rawCategory: category, // Keep the raw category returned by the AI
    },
    reason: String(reason).substring(0, 200),
    recommendation: recommendation ? String(recommendation).substring(0, 400) : '',
    priority: normalizedPriority,
    impactScore: normalizedImpactScore,
    detectedBy: 'ai', // Generic category instead of provider specific 'groq'
  };
}

// ─── Public API ───────────────────────────────────────────────────────────────

export class AiAtsResponseValidator {
  /**
   * Validates and normalizes the raw AI ATS JSON response.
   * Throws if validation fails. Annotations are allowed to be empty.
   */
  public validate(raw: any): IAiAtsResult {
    if (!validateRawResponse(raw)) {
      throw new Error('AI ATS response failed validation');
    }

    const validAnnotations: IAtsAnnotation[] = [];
    let skippedCount = 0;

    for (const rawAnnotation of raw.annotations) {
      const normalized = normalizeAnnotation(rawAnnotation);
      if (normalized) {
        validAnnotations.push(normalized);
      } else {
        skippedCount++;
      }
    }

    if (skippedCount > 0) {
      logger.warn(`[ATS Validator] Skipped ${skippedCount} invalid annotations`);
    }

    // Mathematical Score Consistency Check
    const skillCoverage = Math.round(raw.scoreBreakdown.skillCoverage);
    const experienceRelevance = Math.round(raw.scoreBreakdown.experienceRelevance);
    const projectRelevance = Math.round(raw.scoreBreakdown.projectRelevance);
    const resumeCompleteness = Math.round(raw.scoreBreakdown.resumeCompleteness);
    const qualityScore = Math.round(raw.scoreBreakdown.qualityScore);

    const computedTotal = skillCoverage + experienceRelevance + projectRelevance + resumeCompleteness + qualityScore;
    let finalScore = Math.min(100, Math.max(0, Math.round(raw.atsScore)));

    if (computedTotal !== finalScore) {
      logger.warn(
        `[ATS Validator] Mathematical inconsistency: atsScore (${raw.atsScore}) !== breakdown total (${computedTotal}). Normalizing score to computed total.`,
        { rawScore: raw.atsScore, computedTotal }
      );
      finalScore = Math.min(100, Math.max(0, computedTotal));
    }

    return {
      atsScore: finalScore,
      scoreBreakdown: {
        skillCoverage,
        experienceRelevance,
        projectRelevance,
        resumeCompleteness,
        qualityScore,
      },
      matchedSkills: Array.isArray(raw.matchedSkills) ? raw.matchedSkills.filter((s: any) => typeof s === 'string') : [],
      missingSkills: raw.missingSkills.filter((s: any) => typeof s === 'string'),
      strengths: Array.isArray(raw.strengths) ? raw.strengths.filter((s: any) => typeof s === 'string') : [],
      weaknesses: Array.isArray(raw.weaknesses) ? raw.weaknesses.filter((s: any) => typeof s === 'string') : [],
      recommendations: Array.isArray(raw.recommendations) ? raw.recommendations.filter((s: any) => typeof s === 'string') : [],
      annotations: validAnnotations,
    };
  }
}

export const atsResponseValidator = new AiAtsResponseValidator();
export default atsResponseValidator;
