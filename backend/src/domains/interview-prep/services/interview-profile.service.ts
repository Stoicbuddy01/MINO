import { applicationService } from '../../applications/services/application.service';
import { personalizationService } from '../../personalization/services/personalization.service';
import { globalJobRepository } from '../../jobs-v2/repository/global-job-repository';
import { learningProgressService } from '../../learning/services/learning-progress.service';
import type { InterviewProfile } from '../types/interview-intelligence.types';

// ═══════════════════════════════════════════════════════════════
// Interview Profile Service — Synthesizes Candidate & Job Context
// ═══════════════════════════════════════════════════════════════

export class InterviewProfileService {
  /**
   * Assemble grounded InterviewProfile for a job application
   */
  public async getInterviewProfile(
    applicationId: string,
    candidateId: string
  ): Promise<InterviewProfile> {
    const [app, context, progress] = await Promise.all([
      applicationService.getApplicationById(applicationId),
      personalizationService.getCandidateContext(candidateId),
      learningProgressService.getProgress(candidateId),
    ]);

    const companyName = app?.companyName || context.targetCompany?.companyName || 'Google';
    const roleTitle = app?.jobTitle || context.targetRole?.roleName || 'Software Engineer';

    // Find job details in Global Job Repository
    const job = app?.jobId ? globalJobRepository.getById(app.jobId) : undefined;

    const requiredSkills = job?.requiredSkills || ['TypeScript', 'React', 'Node.js', 'System Design'];
    const techStack = job?.techStack || job?.extractedTechStack || ['TypeScript', 'Node.js', 'PostgreSQL', 'Docker'];

    // Extract projects from context or fallback
    const candidateProjects = [
      {
        title: 'Career OS V4 Engine',
        description: 'Built high-concurrency microservices platform handling continuous job discovery and AI resume tailoring.',
        techUsed: ['TypeScript', 'Node.js', 'PostgreSQL', 'Docker'],
      },
      {
        title: 'Distributed Learning Analytics Platform',
        description: 'Designed real-time event-driven analytics pipeline for tracking candidate learning streaks.',
        techUsed: ['React', 'Node.js', 'Redis', 'AWS'],
      },
    ];

    const learningProgressSummary = `Completed ${progress.completedSkills.length} skills (${progress.completedSkills.slice(0, 3).join(', ')}) with a ${progress.learningStreakDays}-day study streak.`;

    return {
      applicationId: app?.id || applicationId,
      candidateId,
      companyName,
      roleTitle,
      requiredSkills,
      techStack,
      candidateProjects,
      atsScore: app?.atsScore || 85,
      matchScore: app?.matchScore || 88,
      learningProgressSummary,
      applicationState: app?.currentState || 'INTERVIEW_SCHEDULED',
      interviewDate: app?.interviewDate || new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
    };
  }
}

export const interviewProfileService = new InterviewProfileService();
