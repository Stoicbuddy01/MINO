import { oaEvaluationEngine } from '../engines/oa-evaluation.engine';
import { applicationService } from '../../applications/services/application.service';
import type { AssessmentBlueprint, AssessmentSession, AssessmentEvaluationResult } from '../types/oa-platform.types';
import { logger } from '@shared/logger';

const sessionStore = new Map<string, AssessmentSession>();
const resultStore = new Map<string, AssessmentEvaluationResult>();

const sampleBlueprints: AssessmentBlueprint[] = [
  {
    id: 'bp_google_01',
    companyName: 'Google',
    roleTitle: 'Software Engineer',
    title: 'Google OA Coding & Algorithms Challenge 2026',
    durationMinutes: 90,
    totalQuestions: 2,
    difficulty: 'HARD',
    questions: [
      {
        id: 'q_g1',
        type: 'CODING',
        title: 'Maximized Path Sum in Graph with Constraints',
        description: 'Given a directed weighted graph, find the path of maximum total sum visiting at most K nodes with unique colors.',
        difficulty: 'HARD',
        topic: 'Graph Algorithms',
        initialCode: 'function maxPathSum(graph, K) {\n  // Implement your solution here\n  return 0;\n}',
        sampleTestCases: [{ input: 'graph = [[0,1,5]], K=2', expectedOutput: '5' }],
      },
      {
        id: 'q_g2',
        type: 'CODING',
        title: 'Subarray XOR Target Queries',
        description: 'Process Q range queries returning the minimum subarray XOR sum matching target T.',
        difficulty: 'MEDIUM',
        topic: 'Bit Manipulation & Prefix XOR',
        initialCode: 'function minSubarrayXOR(arr, queries) {\n  // Implement solution\n  return [];\n}',
        sampleTestCases: [{ input: 'arr=[1,2,3], queries=[[0,2]]', expectedOutput: '[0]' }],
      },
    ],
  },
  {
    id: 'bp_amazon_01',
    companyName: 'Amazon',
    roleTitle: 'SDE-1',
    title: 'Amazon Online Assessment (Coding + Work Styles)',
    durationMinutes: 70,
    totalQuestions: 3,
    difficulty: 'MEDIUM',
    questions: [
      {
        id: 'q_a1',
        type: 'CODING',
        title: 'Fulfillment Center Package Routing Optimization',
        description: 'Determine the minimum number of trucks required to ship N parcels under capacity bounds.',
        difficulty: 'MEDIUM',
        topic: 'Greedy & Priority Queue',
        initialCode: 'function minParcels(weights, capacity) {\n  return 0;\n}',
        sampleTestCases: [{ input: 'weights=[2,3,4], capacity=6', expectedOutput: '2' }],
      },
      {
        id: 'q_a2',
        type: 'MCQ',
        title: 'Amazon Leadership Principles - Customer Obsession',
        description: 'Which action best exemplifies Customer Obsession during an unpredicted service degradation?',
        difficulty: 'EASY',
        topic: 'Leadership Principles',
        options: [
          'Wait for customer complaints before patching',
          'Proactively notify impacted users and deploy automatic fallback mechanism',
          'Blame third-party vendor',
        ],
        correctAnswer: 'Proactively notify impacted users and deploy automatic fallback mechanism',
      },
    ],
  },
];

export class OAPlatformService {
  /**
   * Get available assessment blueprints
   */
  public async getCatalog(): Promise<AssessmentBlueprint[]> {
    return sampleBlueprints;
  }

  /**
   * Start a new assessment session
   */
  public async startSession(blueprintId: string, candidateId: string): Promise<AssessmentSession> {
    const bp = sampleBlueprints.find((b) => b.id === blueprintId) || sampleBlueprints[0];
    const sessionId = `sess_${Date.now()}`;
    const startedAt = new Date();
    const expiresAt = new Date(startedAt.getTime() + bp.durationMinutes * 60 * 1000);

    const session: AssessmentSession = {
      sessionId,
      candidateId,
      blueprintId: bp.id,
      companyName: bp.companyName,
      title: bp.title,
      startedAt: startedAt.toISOString(),
      expiresAt: expiresAt.toISOString(),
      status: 'IN_PROGRESS',
      questions: bp.questions,
    };

    sessionStore.set(sessionId, session);
    return session;
  }

  /**
   * Submit assessment for evaluation
   */
  public async submitAssessment(
    sessionId: string,
    answers: Record<string, string>
  ): Promise<AssessmentEvaluationResult> {
    const session = sessionStore.get(sessionId);
    if (!session) throw new Error('Session not found');

    session.status = 'COMPLETED';
    const evaluation = oaEvaluationEngine.evaluateSession(session, answers);
    resultStore.set(sessionId, evaluation);

    // Register transition in ALE (Application Lifecycle Engine)
    try {
      const candidateApps = await applicationService.listCandidateApplications(session.candidateId);
      const app = candidateApps.find((a) => a.companyName.toLowerCase() === session.companyName.toLowerCase());
      if (app) {
        await applicationService.transitionState(
          app.id,
          'OA_COMPLETED',
          `Completed OA ${session.title} with score ${evaluation.scorePercentage}%`
        );
      }
    } catch (err: any) {
      logger.warn(`[OAPlatformService] ALE sync skipped: ${err.message}`);
    }

    return evaluation;
  }

  /**
   * Get assessment result
   */
  public async getResult(sessionId: string): Promise<AssessmentEvaluationResult | null> {
    return resultStore.get(sessionId) || null;
  }
}

export const oaPlatformService = new OAPlatformService();
