import type { AssessmentSession, AssessmentEvaluationResult } from '../types/oa-platform.types';

export class OAEvaluationEngine {
  /**
   * Evaluate candidate assessment submission
   */
  public evaluateSession(
    session: AssessmentSession,
    answers: Record<string, string> // questionId -> answer / code string
  ): AssessmentEvaluationResult {
    let totalCorrect = 0;
    const topicScores: Record<string, { correct: number; total: number }> = {};

    for (const q of session.questions) {
      if (!topicScores[q.topic]) {
        topicScores[q.topic] = { correct: 0, total: 0 };
      }
      topicScores[q.topic].total += 1;

      const candidateAns = answers[q.id];
      if (q.type === 'MCQ') {
        if (candidateAns && candidateAns.trim().toLowerCase() === (q.correctAnswer || '').trim().toLowerCase()) {
          totalCorrect += 1;
          topicScores[q.topic].correct += 1;
        }
      } else {
        // Coding / Debugging submission - simulation check
        if (candidateAns && candidateAns.length > 20) {
          totalCorrect += 1;
          topicScores[q.topic].correct += 1;
        }
      }
    }

    const scorePercentage = Math.round((totalCorrect / session.questions.length) * 100);
    const passed = scorePercentage >= 70;

    const topicBreakdown: Record<string, number> = {};
    const weakTopics: string[] = [];
    const strongTopics: string[] = [];

    for (const [topic, data] of Object.entries(topicScores)) {
      const topicPct = Math.round((data.correct / data.total) * 100);
      topicBreakdown[topic] = topicPct;
      if (topicPct < 70) weakTopics.push(topic);
      else strongTopics.push(topic);
    }

    return {
      sessionId: session.sessionId,
      candidateId: session.candidateId,
      blueprintId: session.blueprintId,
      companyName: session.companyName,
      scorePercentage,
      passed,
      topicBreakdown,
      weakTopics,
      strongTopics,
      readinessBoost: passed ? 5 : 2,
      submittedAt: new Date().toISOString(),
    };
  }
}

export const oaEvaluationEngine = new OAEvaluationEngine();
