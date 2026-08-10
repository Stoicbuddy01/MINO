import type { RetryEntry, SubmissionEvent, FailureClass } from '../types/auto-apply.types';
import { logger } from '@shared/logger';

const retryQueue = new Map<string, RetryEntry>();
const deadLetterQueue: SubmissionEvent[] = [];

const MAX_RETRIES = 3;
const BASE_BACKOFF_MS = 2000; // 2 seconds base — scales to minutes in production

export class RetryEngine {
  /**
   * Classify a submission failure as PERMANENT, TEMPORARY, or RATE_LIMITED
   */
  public classifyFailure(errorMessage: string): FailureClass {
    const lower = errorMessage.toLowerCase();
    if (lower.includes('rate limit') || lower.includes('429')) return 'RATE_LIMITED';
    if (lower.includes('not found') || lower.includes('invalid') || lower.includes('already applied')) return 'PERMANENT';
    return 'TEMPORARY';
  }

  /**
   * Register a failed submission into the retry queue
   */
  public registerFailure(event: SubmissionEvent): void {
    const failureClass = this.classifyFailure(event.errorMessage || 'Unknown error');
    event.failureClass = failureClass;

    if (failureClass === 'PERMANENT') {
      logger.warn(`[RetryEngine] Permanent failure for job ${event.jobId} — moving to DLQ`);
      event.status = 'DLQ';
      deadLetterQueue.push(event);
      return;
    }

    const existing = retryQueue.get(event.id);
    const retryCount = (existing?.retryCount || 0) + 1;

    if (retryCount > MAX_RETRIES) {
      logger.warn(`[RetryEngine] Max retries exceeded for job ${event.jobId} — moving to DLQ`);
      event.status = 'DLQ';
      deadLetterQueue.push(event);
      retryQueue.delete(event.id);
      return;
    }

    const backoffMs = BASE_BACKOFF_MS * Math.pow(2, retryCount - 1);
    const nextRetryAt = new Date(Date.now() + backoffMs).toISOString();

    const retryEntry: RetryEntry = {
      submissionEventId: event.id,
      candidateId: event.candidateId,
      jobId: event.jobId,
      companyName: event.companyName,
      jobTitle: event.jobTitle,
      failureClass,
      retryCount,
      nextRetryAt,
      maxRetries: MAX_RETRIES,
      isDead: false,
    };

    retryQueue.set(event.id, retryEntry);
    logger.info(`[RetryEngine] Retry ${retryCount}/${MAX_RETRIES} scheduled at ${nextRetryAt} for job ${event.jobId}`);
  }

  /**
   * Get current retry queue entries
   */
  public getRetryQueue(): RetryEntry[] {
    return Array.from(retryQueue.values());
  }

  /**
   * Get dead letter queue entries
   */
  public getDeadLetterQueue(): SubmissionEvent[] {
    return deadLetterQueue;
  }

  /**
   * Get retry queue size metric
   */
  public getQueueSize(): number {
    return retryQueue.size;
  }
}

export const retryEngine = new RetryEngine();
