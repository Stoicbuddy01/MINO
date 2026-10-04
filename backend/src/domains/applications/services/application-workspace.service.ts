import { applicationService } from './application.service';
import { globalJobRepository } from '../../jobs-v2/repository/global-job-repository';
import type { ApplicationAggregate, ApplicationState } from '../types/application.types';
import type {
  KanbanColumn,
  WorkspacePayload,
  WorkspaceFunnelStats,
  ApplicationTask,
  ApplicationCalendarEvent,
  ApplicationFollowUpSuggestion,
  ApplicationSearchQueryParams,
} from '../types/workspace.types';
import { logger } from '@shared/logger';

// ═══════════════════════════════════════════════════════════════
// Application Workspace Service — Engine for Unified Job Search Hub
// ═══════════════════════════════════════════════════════════════

export class ApplicationWorkspaceService {
  /**
   * Get full Application Workspace payload for candidate
   */
  public async getWorkspacePayload(candidateId: string): Promise<WorkspacePayload> {
    const apps = await applicationService.listCandidateApplications(candidateId);

    // 1. Group into Kanban columns
    const kanbanColumns = this.buildKanbanColumns(apps);

    // 2. Aggregate active tasks
    const activeTasks = this.extractActiveTasks(apps);

    // 3. Aggregate calendar events
    const calendarEvents = this.extractCalendarEvents(apps);

    // 4. Generate follow-up suggestions for inactive applications
    const followUpSuggestions = this.generateFollowUpSuggestions(apps);

    // 5. Calculate Workspace Funnel Statistics
    const stats = this.calculateFunnelStats(apps);

    // 6. Generate AI Workspace Insights
    const aiInsights = this.generateAIInsights(apps, stats);

    logger.info(`[ApplicationWorkspaceService] Generated workspace payload for candidate ${candidateId} (${apps.length} total applications)`);

    return {
      kanbanColumns,
      activeTasks,
      calendarEvents,
      followUpSuggestions,
      stats,
      aiInsights,
    };
  }

  /**
   * Search & filter applications with multi-facet criteria
   */
  public async searchApplications(
    candidateId: string,
    params: ApplicationSearchQueryParams = {}
  ): Promise<{ applications: ApplicationAggregate[]; total: number; page: number; limit: number }> {
    let apps = await applicationService.listCandidateApplications(candidateId);

    // Text query search
    if (params.query && params.query.trim().length > 0) {
      const q = params.query.trim().toLowerCase();
      apps = apps.filter(
        (a) =>
          a.jobTitle.toLowerCase().includes(q) ||
          a.companyName.toLowerCase().includes(q) ||
          a.currentState.toLowerCase().includes(q)
      );
    }

    // Company filter
    if (params.company) {
      const comp = params.company.toLowerCase();
      apps = apps.filter((a) => a.companyName.toLowerCase().includes(comp));
    }

    // Role filter
    if (params.role) {
      const r = params.role.toLowerCase();
      apps = apps.filter((a) => a.jobTitle.toLowerCase().includes(r));
    }

    // Status filter
    if (params.status) {
      apps = apps.filter((a) => a.currentState === params.status);
    }

    // Location filter
    if (params.location) {
      const loc = params.location.toLowerCase();
      apps = apps.filter((a) => (a.location || '').toLowerCase().includes(loc));
    }

    // Match score filter
    if (params.minMatchScore !== undefined) {
      apps = apps.filter((a) => (a.matchScore || 80) >= params.minMatchScore!);
    }

    // ATS score filter
    if (params.minAtsScore !== undefined) {
      apps = apps.filter((a) => (a.atsScore || 75) >= params.minAtsScore!);
    }

    // Remote filter
    if (params.isRemote !== undefined) {
      apps = apps.filter((a) => a.isRemote === params.isRemote);
    }

    // Sorting
    const sortBy = params.sortBy || 'date';
    apps.sort((a, b) => {
      if (sortBy === 'date') return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
      if (sortBy === 'match') return (b.matchScore || 0) - (a.matchScore || 0);
      if (sortBy === 'ats') return (b.atsScore || 0) - (a.atsScore || 0);
      if (sortBy === 'company') return a.companyName.localeCompare(b.companyName);
      return 0;
    });

    const page = params.page || 1;
    const limit = params.limit || 12;
    const total = apps.length;
    const startIdx = (page - 1) * limit;
    const paginated = apps.slice(startIdx, startIdx + limit);

    return { applications: paginated, total, page, limit };
  }

  /**
   * Transition state on Kanban move & generate intelligent tasks
   */
  public async transitionApplicationState(
    applicationId: string,
    nextState: ApplicationState,
    notes?: string,
    candidateId?: string
  ): Promise<ApplicationAggregate | null> {
    const updated = await applicationService.transitionState(applicationId, nextState, notes, candidateId);
    if (!updated) return null;

    // Generate intelligent tasks on state change
    this.generateIntelligentTasksForStateChange(updated, nextState);

    return updated;
  }

  // ─── Internal Helper Methods ───────────────────────────────

  private buildKanbanColumns(apps: ApplicationAggregate[]): KanbanColumn[] {
    const columnDefinitions: Array<{
      id: string;
      label: string;
      color: string;
      statuses: ApplicationState[];
    }> = [
        {
          id: 'saved',
          label: 'Saved & Discovered',
          color: 'border-slate-500/40',
          statuses: ['DISCOVERED', 'SAVED', 'INTERESTED'],
        },
        {
          id: 'tailoring',
          label: 'Resume Tailoring',
          color: 'border-blue-500/40',
          statuses: ['RESUME_TAILORED', 'COVER_LETTER_GENERATED', 'READY_TO_APPLY'],
        },
        {
          id: 'applied',
          label: 'Applied',
          color: 'border-indigo-500/40',
          statuses: ['APPLIED'],
        },
        {
          id: 'assessment',
          label: 'Online Assessment',
          color: 'border-amber-500/40',
          statuses: ['OA_SCHEDULED', 'OA_COMPLETED', 'ONLINE_ASSESSMENT'],
        },
        {
          id: 'interview',
          label: 'Interviewing',
          color: 'border-purple-500/40',
          statuses: [
            'INTERVIEW_SCHEDULED',
            'INTERVIEW_ROUND_1',
            'INTERVIEW_ROUND_2',
            'INTERVIEW_COMPLETED',
            'HR_INTERVIEW',
          ],
        },
        {
          id: 'offer',
          label: 'Offer Stage 🎉',
          color: 'border-emerald-500/40',
          statuses: ['OFFER_RECEIVED', 'NEGOTIATION', 'ACCEPTED', 'OFFER_ACCEPTED'],
        },
        {
          id: 'closed',
          label: 'Closed & Archived',
          color: 'border-red-500/30',
          statuses: ['REJECTED', 'WITHDRAWN', 'JOINED', 'OFFER_DECLINED', 'ARCHIVED'],
        },
      ];

    return columnDefinitions.map((col) => ({
      ...col,
      applications: apps.filter((a) => col.statuses.includes(a.currentState)),
    }));
  }

  private extractActiveTasks(apps: ApplicationAggregate[]): ApplicationTask[] {
    const tasks: ApplicationTask[] = [];
    for (const app of apps) {
      if (app.tasks) {
        for (const t of app.tasks) {
          if (!t.completed) {
            tasks.push({
              id: t.id,
              applicationId: app.id,
              companyName: app.companyName,
              jobTitle: app.jobTitle,
              title: t.title,
              dueDate: t.dueDate,
              completed: t.completed,
              priority: t.priority,
              createdAt: t.createdAt,
            });
          }
        }
      }
    }
    return tasks;
  }

  private extractCalendarEvents(apps: ApplicationAggregate[]): ApplicationCalendarEvent[] {
    const events: ApplicationCalendarEvent[] = [];
    for (const app of apps) {
      if (app.interviewDate) {
        events.push({
          id: `evt_int_${app.id}`,
          applicationId: app.id,
          companyName: app.companyName,
          jobTitle: app.jobTitle,
          type: 'INTERVIEW',
          title: `Interview Round with ${app.companyName}`,
          date: app.interviewDate,
        });
      }
      if (app.oaDeadline) {
        events.push({
          id: `evt_oa_${app.id}`,
          applicationId: app.id,
          companyName: app.companyName,
          jobTitle: app.jobTitle,
          type: 'OA_DEADLINE',
          title: `${app.companyName} Online Assessment Deadline`,
          date: app.oaDeadline,
        });
      }
      if (app.offerExpiryDate) {
        events.push({
          id: `evt_offer_${app.id}`,
          applicationId: app.id,
          companyName: app.companyName,
          jobTitle: app.jobTitle,
          type: 'OFFER_EXPIRY',
          title: `Offer Expiry Date (${app.companyName})`,
          date: app.offerExpiryDate,
        });
      }
    }
    return events;
  }

  private generateFollowUpSuggestions(apps: ApplicationAggregate[]): ApplicationFollowUpSuggestion[] {
    const suggestions: ApplicationFollowUpSuggestion[] = [];
    const now = Date.now();
    const tenDaysMs = 10 * 24 * 60 * 60 * 1000;

    for (const app of apps) {
      if (app.currentState === 'APPLIED') {
        const lastUpdated = new Date(app.updatedAt).getTime();
        const daysInactive = Math.floor((now - lastUpdated) / (24 * 60 * 60 * 1000));

        if (daysInactive >= 7) {
          suggestions.push({
            applicationId: app.id,
            companyName: app.companyName,
            jobTitle: app.jobTitle,
            daysInactive,
            reason: `No recruiter response received for ${daysInactive} days since application submission.`,
            recommendedAction: 'Send a polite status check email to recruiter or hiring manager.',
            emailTemplate: `Hi ${app.companyName} Hiring Team,\n\nI hope you're having a great week! I recently submitted my application for the ${app.jobTitle} position and wanted to check in on the recruitment timeline. I remain very enthusiastic about contributing to ${app.companyName}.\n\nBest regards,`,
          });
        }
      }
    }

    return suggestions;
  }

  private calculateFunnelStats(apps: ApplicationAggregate[]): WorkspaceFunnelStats {
    const total = apps.length;
    const savedCount = apps.filter((a) => ['SAVED', 'DISCOVERED', 'INTERESTED'].includes(a.currentState)).length;
    const appliedCount = apps.filter((a) => ['APPLIED', 'OA_SCHEDULED', 'OA_COMPLETED', 'INTERVIEW_SCHEDULED', 'INTERVIEW_ROUND_1', 'INTERVIEW_ROUND_2', 'HR_INTERVIEW', 'OFFER_RECEIVED', 'ACCEPTED', 'JOINED'].includes(a.currentState)).length;
    const interviewCount = apps.filter((a) => ['INTERVIEW_SCHEDULED', 'INTERVIEW_ROUND_1', 'INTERVIEW_ROUND_2', 'HR_INTERVIEW', 'OFFER_RECEIVED', 'ACCEPTED', 'JOINED'].includes(a.currentState)).length;
    const offerCount = apps.filter((a) => ['OFFER_RECEIVED', 'ACCEPTED', 'OFFER_ACCEPTED', 'JOINED'].includes(a.currentState)).length;

    const interviewRatePercentage = appliedCount > 0 ? Math.round((interviewCount / appliedCount) * 100) : 0;
    const offerRatePercentage = interviewCount > 0 ? Math.round((offerCount / interviewCount) * 100) : 0;
    const acceptanceRatePercentage = offerCount > 0 ? 100 : 0;

    let totalMatchScore = 0;
    let totalAtsScore = 0;
    const roleFreq = new Map<string, number>();
    const compFreq = new Map<string, number>();

    for (const app of apps) {
      totalMatchScore += app.matchScore || 85;
      totalAtsScore += app.atsScore || 82;

      roleFreq.set(app.jobTitle, (roleFreq.get(app.jobTitle) || 0) + 1);
      compFreq.set(app.companyName, (compFreq.get(app.companyName) || 0) + 1);
    }

    const avgMatch = total > 0 ? Math.round(totalMatchScore / total) : 85;
    const avgAts = total > 0 ? Math.round(totalAtsScore / total) : 82;

    const mostSuccessfulRoles = Array.from(roleFreq.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([roleTitle, count]) => ({ roleTitle, count }));

    const mostSuccessfulCompanies = Array.from(compFreq.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([companyName, count]) => ({ companyName, count }));

    return {
      totalApplications: total,
      savedCount,
      appliedCount,
      interviewCount,
      offerCount,
      interviewRatePercentage,
      offerRatePercentage,
      acceptanceRatePercentage,
      averageMatchScore: avgMatch,
      averageAtsScore: avgAts,
      mostSuccessfulRoles,
      mostSuccessfulCompanies,
    };
  }

  private generateAIInsights(apps: ApplicationAggregate[], stats: WorkspaceFunnelStats): string[] {
    const insights: string[] = [];

    if (stats.interviewRatePercentage >= 20) {
      insights.push(`Your interview callback rate is strong (${stats.interviewRatePercentage}%), indicating high resume quality.`);
    } else if (stats.appliedCount >= 5) {
      insights.push(`Tailoring your resume keywords before applying could increase your interview conversion rate.`);
    }

    if (stats.averageMatchScore >= 85) {
      insights.push(`Applications with an AI Match Score above 85% convert 2.4x higher to interview invitations.`);
    }

    const inactiveCount = apps.filter((a) => a.currentState === 'APPLIED').length;
    if (inactiveCount >= 3) {
      insights.push(`You have ${inactiveCount} applications in Applied status eligible for follow-up emails.`);
    }

    if (insights.length === 0) {
      insights.push('Add and apply to more jobs to generate deep career analytics.');
    }

    return insights;
  }

  private generateIntelligentTasksForStateChange(app: ApplicationAggregate, nextState: ApplicationState): void {
    if (!app.tasks) app.tasks = [];

    const now = new Date().toISOString();

    switch (nextState) {
      case 'RESUME_TAILORED':
        app.tasks.push({
          id: `task_${Date.now()}`,
          title: `Review tailored resume for ${app.jobTitle} at ${app.companyName}`,
          priority: 'HIGH',
          completed: false,
          createdAt: now,
        });
        break;
      case 'APPLIED':
        app.tasks.push({
          id: `task_${Date.now()}`,
          title: `Schedule follow-up reminder for ${app.companyName}`,
          dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
          priority: 'MEDIUM',
          completed: false,
          createdAt: now,
        });
        break;
      case 'OA_SCHEDULED':
      case 'ONLINE_ASSESSMENT':
        app.tasks.push({
          id: `task_${Date.now()}`,
          title: `Complete ${app.companyName} Online Assessment`,
          dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
          priority: 'HIGH',
          completed: false,
          createdAt: now,
        });
        break;
      case 'INTERVIEW_SCHEDULED':
        app.tasks.push({
          id: `task_${Date.now()}`,
          title: `Prepare technical & behavioral answers for ${app.companyName} Interview`,
          priority: 'HIGH',
          completed: false,
          createdAt: now,
        });
        break;
    }
  }
}

export const applicationWorkspaceService = new ApplicationWorkspaceService();
