import { ITailoringResult, IChangeItem } from '../types/tailoring.types';
import type { Resume } from '@shared-types/resume';
import { extractResumeSkillProfile } from '../../../constants/skills';
import { logger } from '@shared/logger';

// ─── Original Text Reconstruction ─────────────────────────────────────────────

/**
 * Attempts to recover the original text for a change item from the resume
 * source data when the AI response omits the `original` field.
 *
 * ID formats:
 *   summary                            → resume.personalInfo.summary or resume.summary
 *   experience:<expId>:<bulletId>      → bullet text at that position
 *   project:<projId>:description       → project description
 *
 * Returns an empty string "" if the ID cannot be resolved (still satisfies
 * `required: true` in Mongoose which rejects undefined/null only).
 */
function getOriginalTextFromResume(
  resume: Resume,
  type: 'summary' | 'experience' | 'project',
  formattedId: string
): string {
  try {
    if (type === 'summary') {
      return (resume.personalInfo?.summary || (resume as any).summary || '').trim();
    }

    if (type === 'experience') {
      // formattedId = "experience:<expId>:<bulletId>"
      const parts = formattedId.split(':');
      const expId = parts[1];
      const bulletId = parts[2];
      if (!expId || !bulletId) return '';
      const exp = (resume.experience || []).find((e) => e._id === expId);
      if (!exp) return '';
      const bullet = (exp.bullets || []).find((b) => b._id === bulletId);
      return (bullet?.text || '').trim();
    }

    if (type === 'project') {
      // formattedId = "project:<projId>:description"
      const parts = formattedId.split(':');
      const projId = parts[1];
      if (!projId) return '';
      const proj = (resume.projects || []).find((p) => p._id === projId);
      return (proj?.description || '').trim();
    }
  } catch (err: any) {
    logger.warn('[Tailoring Validator] Error during original text reconstruction', {
      formattedId,
      type,
      error: err.message,
    });
  }

  return '';
}

// ─── Safety Validator ─────────────────────────────────────────────────────────

export class TailoringSafetyValidator {
  public validate(raw: any, resume: Resume): ITailoringResult {
    if (!raw || typeof raw !== 'object') {
      throw new Error('AI tailoring response is not a valid object');
    }

    const originalSkillsProfile = extractResumeSkillProfile(resume);
    const originalSkillsSet = new Set(originalSkillsProfile.allSkills);
    const originalCompanies = (resume.experience || [])
      .map((e) => (e.company || '').toLowerCase().trim())
      .filter(Boolean);
    const originalCompanySet = new Set(originalCompanies);

    // List of common tech companies to prevent fabrication of well-known company experience
    const commonCompanies = [
      'google', 'microsoft', 'apple', 'meta', 'amazon', 'netflix', 'facebook',
      'twitter', 'uber', 'airbnb', 'spotify', 'stripe', 'openai', 'anthropic'
    ];

    // Helper: Extracts numbers (e.g. 5, 20%, $10k) from text
    const extractMetrics = (text: string): string[] => {
      const matches = text.match(/\b\d+(?:\.\d+)?%?\b|\$\d+(?:,\d+)*(?:\.\d+)?[kKmMbB]?\b/g);
      return matches ? matches.map((m) => m.toLowerCase().replace(/[^a-z0-9]/g, '')) : [];
    };

    // Helper: Checks if the change is valid and safe
    const evaluateChangeSafety = (original: string, suggested: string): { safe: boolean; warning?: string } => {
      // 1. Skill safety check (BLOCKING)
      const suggestedProfile = extractResumeSkillProfile({
        skills: [],
        experience: [{ _id: 'temp', bullets: [{ _id: 'bullet', text: suggested }] }],
      } as any);

      for (const skill of suggestedProfile.allSkills) {
        if (!originalSkillsSet.has(skill)) {
          return { safe: false };
        }
      }

      // 2. Company safety check (BLOCKING)
      const suggestedLower = suggested.toLowerCase();
      for (const company of commonCompanies) {
        const regex = new RegExp(`\\b${company}\\b`, 'i');
        if (regex.test(suggestedLower) && !originalCompanySet.has(company)) {
          return { safe: false };
        }
      }

      // 3. Metric safety check (WARNING ONLY)
      const origMetrics = new Set(extractMetrics(original));
      const sugMetrics = extractMetrics(suggested);
      let warning: string | undefined;

      for (const m of sugMetrics) {
        if (!origMetrics.has(m)) {
          warning = 'Warning: Suggestion introduces a new metric or number not found in the original resume.';
          break;
        }
      }

      return { safe: true, warning };
    };

    const tailoredSummary = typeof raw.tailoredSummary === 'string' ? raw.tailoredSummary.trim() : '';
    const overallConfidence = typeof raw.confidence === 'number' ? Math.max(0, Math.min(100, raw.confidence)) : 100;

    const summarySafety = evaluateChangeSafety(resume.personalInfo?.summary || (resume as any).summary || '', tailoredSummary);

    // ── Experience Changes ─────────────────────────────────────────────────────
    const experienceChanges = Array.isArray(raw.experienceChanges)
      ? raw.experienceChanges.map((ec: any) => {
          const experienceId = String(ec.experienceId || '').trim();
          const bulletId = String(ec.bulletId || '').trim();
          const suggested = String(ec.suggested || '').trim();
          const reason = String(ec.reason || '').trim();
          const confidence = typeof ec.confidence === 'number' ? Math.max(0, Math.min(100, ec.confidence)) : 100;

          // Reconstruct original if AI omitted it
          let original = String(ec.original || '').trim();
          if (!original && experienceId && bulletId) {
            const fakeId = `experience:${experienceId}:${bulletId}`;
            original = getOriginalTextFromResume(resume, 'experience', fakeId);
            if (original) {
              logger.warn('[Tailoring Validator] Reconstructed missing original for experience change', {
                experienceId,
                bulletId,
              });
            }
          }

          if (!experienceId || !bulletId || !suggested) {
            logger.warn('[Tailoring Validator] Rejected malformed experienceChange — missing required fields', {
              experienceId,
              bulletId,
              suggested: !!suggested,
            });
            return null;
          }

          const safety = evaluateChangeSafety(original, suggested);
          return {
            experienceId,
            bulletId,
            original,
            suggested,
            reason,
            confidence,
            safe: safety.safe,
            warning: safety.warning,
          };
        })
        .filter((ec: any) => ec !== null && ec.safe)
      : [];

    // ── Project Changes ────────────────────────────────────────────────────────
    const projectChanges = Array.isArray(raw.projectChanges)
      ? raw.projectChanges.map((pc: any) => {
          const projectId = String(pc.projectId || '').trim();
          const suggested = String(pc.suggested || '').trim();
          const reason = String(pc.reason || '').trim();
          const confidence = typeof pc.confidence === 'number' ? Math.max(0, Math.min(100, pc.confidence)) : 100;

          // Reconstruct original if AI omitted it
          let original = String(pc.original || '').trim();
          if (!original && projectId) {
            const fakeId = `project:${projectId}:description`;
            original = getOriginalTextFromResume(resume, 'project', fakeId);
            if (original) {
              logger.warn('[Tailoring Validator] Reconstructed missing original for project change', {
                projectId,
              });
            }
          }

          if (!projectId || !suggested) {
            logger.warn('[Tailoring Validator] Rejected malformed projectChange — missing required fields', {
              projectId,
              suggested: !!suggested,
            });
            return null;
          }

          const safety = evaluateChangeSafety(original, suggested);
          return {
            projectId,
            original,
            suggested,
            reason,
            confidence,
            safe: safety.safe,
            warning: safety.warning,
          };
        })
        .filter((pc: any) => pc !== null && pc.safe)
      : [];

    // ── Unified Changes Array ──────────────────────────────────────────────────
    const changes: IChangeItem[] = Array.isArray(raw.changes)
      ? raw.changes.map((c: any) => {
          const id = String(c.id || '').trim();
          const type: 'summary' | 'experience' | 'project' =
            c.type === 'summary' || c.type === 'experience' || c.type === 'project'
              ? c.type
              : 'experience';
          const suggested = String(c.suggested || '').trim();
          const reason = String(c.reason || '').trim();
          const confidence = typeof c.confidence === 'number' ? Math.max(0, Math.min(100, c.confidence)) : 100;

          // Build canonical formatted ID
          let formattedId: string;
          if (type === 'experience') {
            const parts = id.split(':');
            formattedId = `experience:${parts[1] || 'exp'}:${parts[2] || parts[0]}`;
          } else if (type === 'project') {
            const parts = id.split(':');
            formattedId = `project:${parts[1] || parts[0]}:description`;
          } else {
            formattedId = 'summary';
          }

          // Reconstruct original if AI omitted it
          let original = String(c.original || '').trim();
          if (!original) {
            original = getOriginalTextFromResume(resume, type, formattedId);
            if (original) {
              logger.warn('[Tailoring Validator] Reconstructed missing original for unified change', {
                formattedId,
                type,
              });
            }
          }

          if (!formattedId || !suggested) {
            logger.warn('[Tailoring Validator] Rejected malformed change — missing id or suggested', {
              formattedId,
              suggested: !!suggested,
              type,
            });
            return null;
          }

          const safety = evaluateChangeSafety(original, suggested);
          return {
            id: formattedId,
            type,
            original,
            suggested,
            reason,
            confidence,
            safe: safety.safe,
            warning: safety.warning,
          };
        })
        .filter((c: any) => c !== null && c.safe)
      : [];

    return {
      tailoredSummary: summarySafety.safe ? tailoredSummary : '',
      experienceChanges,
      projectChanges,
      tailoringScore: { beforeScore: 0, afterScore: 0, improvement: 0 },
      changes,
      confidence: overallConfidence,
    };
  }
}

export const tailoringSafetyValidator = new TailoringSafetyValidator();
export default tailoringSafetyValidator;
