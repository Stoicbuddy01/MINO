import type { ApplicationAggregate, ApplicationState } from './application.types';
import type { JobV2 } from '../../jobs-v2/types/jobs-v2.types';

// ═══════════════════════════════════════════════════════════════
// Application Workspace Domain — Types & Data Models
// ═══════════════════════════════════════════════════════════════

export interface ApplicationNote {
  id: string;
  applicationId: string;
  author: 'CANDIDATE' | 'RECRUITER';
  content: string;
  createdAt: string;
}

export interface ApplicationTask {
  id: string;
  applicationId: string;
  companyName: string;
  jobTitle: string;
  title: string;
  dueDate?: string;
  completed: boolean;
  priority: 'HIGH' | 'MEDIUM' | 'LOW';
  createdAt: string;
}

export interface ApplicationCalendarEvent {
  id: string;
  applicationId: string;
  companyName: string;
  jobTitle: string;
  type: 'INTERVIEW' | 'OA_DEADLINE' | 'FOLLOW_UP' | 'OFFER_EXPIRY';
  title: string;
  date: string;
}

export interface ApplicationFollowUpSuggestion {
  applicationId: string;
  companyName: string;
  jobTitle: string;
  daysInactive: number;
  reason: string;
  recommendedAction: string;
  emailTemplate: string;
}

export interface WorkspaceFunnelStats {
  totalApplications: number;
  savedCount: number;
  appliedCount: number;
  interviewCount: number;
  offerCount: number;
  interviewRatePercentage: number;
  offerRatePercentage: number;
  acceptanceRatePercentage: number;
  averageMatchScore: number;
  averageAtsScore: number;
  mostSuccessfulRoles: Array<{ roleTitle: string; count: number }>;
  mostSuccessfulCompanies: Array<{ companyName: string; count: number }>;
}

export interface KanbanColumn {
  id: string;
  label: string;
  color: string;
  statuses: ApplicationState[];
  applications: ApplicationAggregate[];
}

export interface WorkspacePayload {
  kanbanColumns: KanbanColumn[];
  activeTasks: ApplicationTask[];
  calendarEvents: ApplicationCalendarEvent[];
  followUpSuggestions: ApplicationFollowUpSuggestion[];
  stats: WorkspaceFunnelStats;
  aiInsights: string[];
}

export interface ApplicationSearchQueryParams {
  query?: string;
  company?: string;
  role?: string;
  status?: ApplicationState;
  location?: string;
  technology?: string;
  isRemote?: boolean;
  minSalary?: number;
  maxSalary?: number;
  minMatchScore?: number;
  minAtsScore?: number;
  sortBy?: 'date' | 'match' | 'ats' | 'company';
  page?: number;
  limit?: number;
}
