import { greenhouseSubmissionAdapter } from './greenhouse-submission.adapter';
import { leverSubmissionAdapter } from './lever-submission.adapter';
import { genericAtsSubmissionProvider } from './generic-ats.provider';
import type { IApplicationSubmissionProvider, SubmissionRequest, SubmissionResult } from './submission-provider.interface';
import { logger } from '@shared/logger';

/**
 * Submission Provider Registry
 * Routes application submissions to the correct adapter based on job source/URL.
 * New providers register here without modifying core Auto Apply business logic.
 */
export class SubmissionProviderRegistry {
  private providers: IApplicationSubmissionProvider[] = [
    greenhouseSubmissionAdapter,
    leverSubmissionAdapter,
    genericAtsSubmissionProvider, // Fallback — always last
  ];

  /**
   * Resolve the appropriate provider for a given job and submit
   */
  public async submit(request: SubmissionRequest): Promise<SubmissionResult> {
    const provider = this.providers.find((p) =>
      p.supportsJob(request.companyName, request.applyUrl)
    ) || genericAtsSubmissionProvider;

    logger.info(`[SubmissionProviderRegistry] Routing job ${request.jobId} to provider: ${provider.providerName}`);
    return provider.submitApplication(request);
  }

  /**
   * Register a new provider (for future extensibility)
   */
  public register(provider: IApplicationSubmissionProvider): void {
    // Insert before the generic fallback (last item)
    this.providers.splice(this.providers.length - 1, 0, provider);
    logger.info(`[SubmissionProviderRegistry] Registered new provider: ${provider.providerName}`);
  }
}

export const submissionProviderRegistry = new SubmissionProviderRegistry();
