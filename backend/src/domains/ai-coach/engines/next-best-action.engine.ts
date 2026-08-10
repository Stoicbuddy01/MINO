import type { CandidateActionItem } from '../types/ai-coach.types';
import type { CandidateContext } from '../../personalization/types/personalization.types';

export class NextBestActionEngine {
  /**
   * Rank next best candidate actions dynamically based on PPE CandidateContext
   */
  public generateNextBestActions(context: CandidateContext): CandidateActionItem[] {
    const role = context.targetRole.roleName;
    const company = context.targetCompany.companyName;
    const actions: CandidateActionItem[] = [];

    // 1. High Priority Job Match
    if (context.jobsContext?.topMatches?.length) {
      const topJob = context.jobsContext.topMatches[0];
      actions.push({
        id: `act_job_${topJob.jobId}`,
        type: 'APPLY_JOB',
        title: `Apply to ${topJob.title} at ${topJob.company}`,
        description: `High match rating (${topJob.matchScore}%). Position aligns directly with your target salary.`,
        priorityScore: 95,
        targetUrl: `/jobs/${topJob.jobId}`,
        reason: 'Matches target role, company category, and salary expectations',
      });
    }

    // 2. High Priority OA Preparation
    actions.push({
      id: 'act_oa_google',
      type: 'TAKE_MOCK_OA',
      title: `Take ${company} Online Assessment Mock`,
      description: `Complete timed 90-min coding test benchmark tailored for ${company} hiring loops.`,
      priorityScore: 88,
      targetUrl: '/oa',
      reason: 'Essential for technical screening benchmark',
    });

    // 3. Spaced Revision / Learning Task
    if (context.learningContext?.spacedRevisionDueToday?.length) {
      const topTopic = context.learningContext.spacedRevisionDueToday[0];
      actions.push({
        id: 'act_learning_revision',
        type: 'COMPLETE_LEARNING',
        title: `Revise Spaced Topic: ${topTopic}`,
        description: 'Complete 15-minute concept review to solidify skill retention.',
        priorityScore: 82,
        targetUrl: '/intelligence',
        reason: 'Required for maintaining skill strength score',
      });
    }

    // 4. Resume Optimization
    if (context.readiness?.resumeScore < 85) {
      actions.push({
        id: 'act_resume_tailor',
        type: 'TAILOR_RESUME',
        title: `Optimize Bullet Points for ${role}`,
        description: 'Add quantified metrics and ATS keywords to raise resume score above 85%.',
        priorityScore: 78,
        targetUrl: '/resumes',
        reason: 'Low ATS bullet score detected',
      });
    }

    return actions.sort((a, b) => b.priorityScore - a.priorityScore);
  }
}

export const nextBestActionEngine = new NextBestActionEngine();
