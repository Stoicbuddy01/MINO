import { globalJobRepository } from '../repository/global-job-repository';
import type { IndexedJob, JobEvent } from '../types/indexed-job.types';
import { logger } from '@shared/logger';

// ═══════════════════════════════════════════════════════════════
// Job Notification Service — Event-Driven Notifications
// Listens to GlobalJobRepository events and triggers notifications
// ═══════════════════════════════════════════════════════════════

export interface JobNotification {
  id: string;
  candidateId: string;
  type: 'NEW_MATCHING_JOB' | 'SAVED_JOB_UPDATED' | 'JOB_EXPIRED' | 'NEW_COMPANY_HIRING';
  title: string;
  message: string;
  jobId: string;
  timestamp: string;
  read: boolean;
}

export class JobNotificationService {
  private notifications: Map<string, JobNotification[]> = new Map();

  constructor() {
    // Register listeners on Global Job Repository
    globalJobRepository.on('JOB_DISCOVERED', (event) => this.handleJobDiscovered(event));
    globalJobRepository.on('JOB_EXPIRED', (event) => this.handleJobExpired(event));
    globalJobRepository.on('JOB_UPDATED', (event) => this.handleJobUpdated(event));

    logger.info('[JobNotificationService] Registered event listeners on GlobalJobRepository');
  }

  private handleJobDiscovered(event: JobEvent): void {
    const job = event.job;
    // Log discovery event for notification dispatch
    logger.info(`[JobNotificationService] Discovered job "${job.roleTitle}" at "${job.companyName}" (${job.connectorId})`);
  }

  private handleJobExpired(event: JobEvent): void {
    const job = event.job;
    logger.info(`[JobNotificationService] Expired job "${job.roleTitle}" at "${job.companyName}" (${job.id})`);
  }

  private handleJobUpdated(event: JobEvent): void {
    const job = event.job;
    logger.info(`[JobNotificationService] Updated job "${job.roleTitle}" at "${job.companyName}" (${job.id})`);
  }

  /**
   * Get notifications for candidate
   */
  public getCandidateNotifications(candidateId: string): JobNotification[] {
    return this.notifications.get(candidateId) || [];
  }

  /**
   * Mark notification as read
   */
  public markAsRead(candidateId: string, notificationId: string): boolean {
    const list = this.notifications.get(candidateId);
    if (!list) return false;
    const n = list.find((item) => item.id === notificationId);
    if (n) {
      n.read = true;
      return true;
    }
    return false;
  }
}

export const jobNotificationService = new JobNotificationService();
