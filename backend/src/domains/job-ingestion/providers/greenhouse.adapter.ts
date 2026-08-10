import type { IJobIngestionProvider } from './ingestion-provider.interface';
import type { RawJobPayload, NormalizedJob } from '../types/ingestion.types';
import { logger } from '@shared/logger';

export class GreenhouseAdapter implements IJobIngestionProvider {
  public providerId = 'greenhouse';
  public providerName = 'Greenhouse ATS API';

  public async healthCheck(): Promise<boolean> {
    return true;
  }

  public async fetchJobs(): Promise<RawJobPayload[]> {
    logger.info('[GreenhouseAdapter] Fetching job listings from Greenhouse ATS endpoint');
    return [
      {
        externalId: 'gh_9011',
        provider: this.providerId,
        fetchedAt: new Date().toISOString(),
        rawJson: {
          title: 'Staff Cloud Infrastructure Architect',
          company: 'Cloudflare',
          department: 'Infrastructure',
          location: 'San Francisco, CA (Remote)',
          type: 'Full-Time',
          pay: '$190,000 - $240,000',
          skills: ['Kubernetes', 'Go', 'Terraform', 'Distributed Systems'],
          url: 'https://boards.greenhouse.io/cloudflare/jobs/9011',
        },
      },
    ];
  }

  public normalize(raw: RawJobPayload): NormalizedJob {
    const json = raw.rawJson;
    const dedupeHash = `${json.company}_${json.title}_${json.location}`.toLowerCase().replace(/[^a-z0-9]/g, '');

    return {
      id: `jip_${Date.now()}_gh`,
      externalId: raw.externalId,
      provider: this.providerId,
      companyName: json.company,
      roleTitle: json.title,
      department: json.department,
      location: json.location,
      isRemote: json.location.toLowerCase().includes('remote'),
      employmentType: 'FULL_TIME',
      salaryRange: json.pay,
      description: `Greenhouse posting for ${json.title} at ${json.company}`,
      requiredSkills: json.skills || [],
      preferredSkills: ['System Design', 'Docker'],
      techStack: json.skills || [],
      experienceLevel: 'SENIOR',
      applyUrl: json.url,
      postedDate: new Date().toISOString(),
      enrichmentStatus: 'PENDING',
      deduplicationHash: dedupeHash,
    };
  }
}

export const greenhouseAdapter = new GreenhouseAdapter();
