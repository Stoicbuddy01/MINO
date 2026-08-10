import type { CopilotIntent } from '../types/copilot.types';

// ═══════════════════════════════════════════════════════════════
// Intent Detector Engine — Classifies Candidate Queries
// ═══════════════════════════════════════════════════════════════

export class IntentDetectorEngine {
  /**
   * Detect intent from user prompt text
   */
  public detectIntent(query: string): CopilotIntent {
    const q = query.toLowerCase();

    if (/google|microsoft|amazon|meta|apple|netflix|stripe|uber|company|target/i.test(q)) {
      return 'TARGET_COMPANY_STRATEGY';
    }
    if (/ats|keyword|score|pass|resume score|parser/i.test(q)) {
      return 'ATS_IMPROVEMENT';
    }
    if (/reject|rejection|why am i|failed|no callback/i.test(q)) {
      return 'REJECTION_DIAGNOSIS';
    }
    if (/docker|k8s|kubernetes|react|python|learn|roadmap|skill/i.test(q)) {
      return 'LEARNING_PRIORITY';
    }
    if (/apply|job|match|which jobs|where to apply/i.test(q)) {
      return 'JOB_SELECTION';
    }
    if (/interview|mock|prepare|questions|system design/i.test(q)) {
      return 'MOCK_INTERVIEW_PREP';
    }
    if (/health|readiness|status|how am i doing|progress/i.test(q)) {
      return 'CAREER_HEALTH_CHECK';
    }

    return 'GENERAL_CAREER_ADVICE';
  }
}

export const intentDetectorEngine = new IntentDetectorEngine();
