import type { IApplicationSubmissionProvider, SubmissionRequest, SubmissionResult } from './submission-provider.interface';
import { logger } from '@shared/logger';

export class GenericAtsSubmissionProvider implements IApplicationSubmissionProvider {
  public providerName = 'GenericATSConnector';

  public supportsJob(_companyName: string, _jobUrl?: string): boolean {
    return true; // Default fallback provider for all job portals
  }

  public async submitApplication(request: SubmissionRequest): Promise<SubmissionResult> {
    logger.info(`[GenericAtsSubmissionProvider] Submitting application for ${request.jobTitle} at ${request.companyName}`);

    // Simulate automated form submission latency
    await new Promise((resolve) => setTimeout(resolve, 800));

    return {
      success: true,
      submissionId: `sub_${Date.now()}`,
      providerName: this.providerName,
      timestamp: new Date().toISOString(),
      confirmationReference: `CONF-${Math.random().toString(36).substring(2, 8).toUpperCase()}`,
    };
  }
}

export const genericAtsSubmissionProvider = new GenericAtsSubmissionProvider();
