import type { IJobProvider, JobSearchQueryParams, CompanyOverview, RoleOverview } from './job-provider.interface';
import type { JobV2 } from '../types/jobs-v2.types';
import { logger } from '@shared/logger';

export class ArbeitnowJobProvider implements IJobProvider {
  public providerName = 'Arbeitnow API';

  public async fetchJobs(params: JobSearchQueryParams): Promise<{ jobs: JobV2[]; total: number }> {
    try {
      const searchUrl = new URL('https://www.arbeitnow.com/api/job-board-api');
      if (params.page) {
        searchUrl.searchParams.append('page', String(params.page));
      }

      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 3000);

      const res = await fetch(searchUrl.toString(), {
        signal: controller.signal,
        headers: { Accept: 'application/json' },
      });
      clearTimeout(timeout);

      if (!res.ok) {
        logger.warn(`[ArbeitnowJobProvider] HTTP error: ${res.status}`);
        return { jobs: [], total: 0 };
      }

      const data = (await res.json()) as any;
      const rawJobs: any[] = data.data || [];

      let filtered = rawJobs;
      if (params.query) {
        const q = params.query.toLowerCase();
        filtered = filtered.filter(
          (j) =>
            (j.title && j.title.toLowerCase().includes(q)) ||
            (j.company_name && j.company_name.toLowerCase().includes(q)) ||
            (j.tags && j.tags.some((t: string) => t.toLowerCase().includes(q)))
        );
      }

      const jobs: JobV2[] = filtered.map((item) => {
        const tags: string[] = Array.isArray(item.tags) ? item.tags : [];
        const isRemote = Boolean(item.remote);
        const cleanDesc = item.description ? item.description.replace(/<[^>]*>?/gm, '').slice(0, 800) : `Job posting for ${item.title} at ${item.company_name}`;

        return {
          id: `arbeitnow_${item.slug || Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
          companyName: item.company_name || 'Global Engineering Corp',
          companyLogo: `https://logo.clearbit.com/${(item.company_name || 'corp').toLowerCase().replace(/[^a-z0-9]/g, '')}.com`,
          roleTitle: item.title || 'Full Stack Engineer',
          location: item.location || (isRemote ? 'Remote' : 'Hybrid'),
          workMode: isRemote ? 'REMOTE' : 'HYBRID',
          isRemote,
          employmentType: Array.isArray(item.job_types) && item.job_types.length > 0 ? item.job_types[0].toUpperCase().replace('-', '_') : 'FULL_TIME',
          salaryRange: '$110,000 - $165,000',
          experienceLevel: item.title.toLowerCase().includes('senior') ? 'SENIOR' : item.title.toLowerCase().includes('lead') ? 'LEAD' : 'MID',
          postedDate: item.created_at ? new Date(item.created_at * 1000).toISOString() : new Date().toISOString(),
          postedAt: item.created_at ? new Date(item.created_at * 1000).toISOString() : new Date().toISOString(),
          description: cleanDesc,
          requiredSkills: tags.slice(0, 5).length > 0 ? tags.slice(0, 5) : ['JavaScript', 'TypeScript', 'Node.js'],
          preferredSkills: tags.slice(5, 9),
          applyUrl: item.url,
          sourceProvider: 'Arbeitnow API',
          matchScore: 85,
        };
      });

      return { jobs, total: jobs.length };
    } catch (err: any) {
      logger.error(`[ArbeitnowJobProvider] Error fetching live jobs: ${err.message}`);
      return { jobs: [], total: 0 };
    }
  }

  public async getJobById(jobId: string): Promise<JobV2 | null> {
    return null;
  }

  public async getCompanyOverview(companyId: string): Promise<CompanyOverview | null> {
    return null;
  }

  public async getRoleOverview(roleId: string): Promise<RoleOverview | null> {
    return null;
  }
}

export const arbeitnowJobProvider = new ArbeitnowJobProvider();
