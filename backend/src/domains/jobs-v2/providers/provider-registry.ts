import type { IJobProvider, JobSearchQueryParams, CompanyOverview, RoleOverview } from './job-provider.interface';
import type { JobV2 } from '../types/jobs-v2.types';
import { webJobScraperProvider } from './web-job-scraper.adapter';
import { remotiveJobProvider } from './remotive.adapter';
import { arbeitnowJobProvider } from './arbeitnow.adapter';
import { themuseJobProvider } from './themuse.adapter';
import { greenhousePublicJobProvider } from './greenhouse-public.adapter';
import { leverPublicJobProvider } from './lever-public.adapter';
import { ashbyPublicJobProvider } from './ashby-public.adapter';
import { smartRecruitersPublicJobProvider } from './smartrecruiters-public.adapter';
import { workablePublicJobProvider } from './workable-public.adapter';
import { recruiteePublicJobProvider } from './recruitee-public.adapter';
import { internalJobProvider } from './internal-job.provider';
import { logger } from '@shared/logger';

export interface ProviderQueryResult {
  providerName: string;
  latencyMs: number;
  success: boolean;
  count: number;
  error?: string;
}

export class JobProviderRegistry implements IJobProvider {
  public providerName = 'Aggregated Multi-Provider Registry';

  private providers: IJobProvider[] = [
    webJobScraperProvider,
    remotiveJobProvider,
    arbeitnowJobProvider,
    themuseJobProvider,
    greenhousePublicJobProvider,
    leverPublicJobProvider,
    ashbyPublicJobProvider,
    smartRecruitersPublicJobProvider,
    workablePublicJobProvider,
    recruiteePublicJobProvider,
    internalJobProvider,
  ];

  private lastProviderMetrics: ProviderQueryResult[] = [];

  public getMetrics(): ProviderQueryResult[] {
    return this.lastProviderMetrics;
  }

  public async fetchJobs(params: JobSearchQueryParams): Promise<{ jobs: JobV2[]; total: number }> {
    logger.info(`[JobProviderRegistry] Executing multi-provider search query="${params.query || '*'}" across ${this.providers.length} live providers`);
    const startTime = Date.now();
    const metrics: ProviderQueryResult[] = [];
    const allJobs: JobV2[] = [];

    const providerPromises = this.providers.map(async (provider) => {
      const pStart = Date.now();
      try {
        const timeoutPromise = new Promise<{ jobs: JobV2[]; total: number }>((_, reject) =>
          setTimeout(() => reject(new Error('Provider timeout exceeded (3000ms)')), 3000)
        );

        const res = await Promise.race([provider.fetchJobs(params), timeoutPromise]);
        const latency = Date.now() - pStart;

        metrics.push({
          providerName: provider.providerName,
          latencyMs: latency,
          success: true,
          count: res.jobs.length,
        });

        return res.jobs;
      } catch (err: any) {
        const latency = Date.now() - pStart;
        logger.warn(`[JobProviderRegistry] Provider ${provider.providerName} failed/timed out: ${err.message}`);
        metrics.push({
          providerName: provider.providerName,
          latencyMs: latency,
          success: false,
          count: 0,
          error: err.message,
        });
        return [];
      }
    });

    const results = await Promise.allSettled(providerPromises);

    for (const res of results) {
      if (res.status === 'fulfilled') {
        allJobs.push(...res.value);
      }
    }

    // Guarantee: ensure every job has a valid external applyUrl for redirection
    allJobs.forEach((j) => {
      if (!j.applyUrl || !j.applyUrl.startsWith('http')) {
        j.applyUrl = `https://www.google.com/search?q=${encodeURIComponent('apply ' + j.companyName + ' ' + j.roleTitle + ' job')}`;
      }
    });

    // Fallback guarantee: if zero jobs fetched due to rate limits or offline network, fetch internal dataset
    if (allJobs.length === 0) {
      logger.info(`[JobProviderRegistry] Network/Rate limit fallback: Querying internal job provider.`);
      const fallbackRes = await internalJobProvider.fetchJobs(params);
      allJobs.push(...fallbackRes.jobs);
    }

    this.lastProviderMetrics = metrics;

    logger.info(`[JobProviderRegistry] Search completed in ${Date.now() - startTime}ms. Gathered ${allJobs.length} live job postings.`);

    return { jobs: allJobs, total: allJobs.length };
  }

  public async getJobById(jobId: string): Promise<JobV2 | null> {
    for (const provider of this.providers) {
      try {
        const job = await provider.getJobById(jobId);
        if (job) return job;
      } catch {
        continue;
      }
    }
    return internalJobProvider.getJobById(jobId);
  }

  public async getCompanyOverview(companyId: string): Promise<CompanyOverview | null> {
    return internalJobProvider.getCompanyOverview(companyId);
  }

  public async getRoleOverview(roleId: string): Promise<RoleOverview | null> {
    return internalJobProvider.getRoleOverview(roleId);
  }
}

export const jobProviderRegistry = new JobProviderRegistry();
