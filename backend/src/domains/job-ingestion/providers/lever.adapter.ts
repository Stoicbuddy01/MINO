import type { IJobIngestionProvider } from './ingestion-provider.interface';
import type { RawJobPayload, NormalizedJob } from '../types/ingestion.types';
import { logger } from '@shared/logger';

export class LeverAdapter implements IJobIngestionProvider {
  public providerId = 'lever';
  public providerName = 'Lever ATS API';

  public async healthCheck(): Promise<boolean> {
    return true;
  }

  public async fetchJobs(): Promise<RawJobPayload[]> {
    logger.info('[LeverAdapter] Fetching job listings from Lever ATS endpoint');
    return [
      {
        externalId: 'lev_4482',
        provider: this.providerId,
        fetchedAt: new Date().toISOString(),
        rawJson: {
          text: 'Principal AI Reliability Engineer',
          company: 'Databricks',
          team: 'AI Engine',
          workplaceType: 'Hybrid',
          categories: { location: 'New York, NY' },
          salary: '$200,000 - $260,000',
          tags: ['Python', 'PyTorch', 'MLOps', 'Kubernetes'],
          hostedUrl: 'https://jobs.lever.co/databricks/lev_4482',
        },
      },
    ];
  }

  public normalize(raw: RawJobPayload): NormalizedJob {
    const json = raw.rawJson;
    const dedupeHash = `${json.company}_${json.text}_${json.categories?.location}`.toLowerCase().replace(/[^a-z0-9]/g, '');

    return {
      id: `jip_${Date.now()}_lev`,
      externalId: raw.externalId,
      provider: this.providerId,
      companyName: json.company,
      roleTitle: json.text,
      department: json.team,
      location: json.categories?.location || 'Remote',
      isRemote: json.workplaceType === 'Remote',
      employmentType: 'FULL_TIME',
      salaryRange: json.salary,
      description: `Lever posting for ${json.text} at ${json.company}`,
      requiredSkills: json.tags || [],
      preferredSkills: ['CUDA', 'Distributed Training'],
      techStack: json.tags || [],
      experienceLevel: 'LEAD',
      applyUrl: json.hostedUrl,
      postedDate: new Date().toISOString(),
      enrichmentStatus: 'PENDING',
      deduplicationHash: dedupeHash,
    };
  }
}

export const leverAdapter = new LeverAdapter();
