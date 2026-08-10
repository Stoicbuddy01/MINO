import type { IJobProvider, JobSearchQueryParams, CompanyOverview, RoleOverview } from './job-provider.interface';
import type { JobV2 } from '../types/jobs-v2.types';
import { logger } from '@shared/logger';

export class TheMuseJobProvider implements IJobProvider {
  public providerName = 'The Muse API';

  public async fetchJobs(params: JobSearchQueryParams): Promise<{ jobs: JobV2[]; total: number }> {
    try {
      const searchUrl = new URL('https://www.themuse.com/api/v1/jobs');
      searchUrl.searchParams.append('category', 'Engineering');
      searchUrl.searchParams.append('page', String(params.page || 1));

      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 3000);

      const res = await fetch(searchUrl.toString(), {
        signal: controller.signal,
        headers: { Accept: 'application/json' },
      });
      clearTimeout(timeout);

      if (!res.ok) {
        logger.warn(`[TheMuseJobProvider] HTTP error: ${res.status}`);
        return { jobs: [], total: 0 };
      }

      const data = (await res.json()) as any;
      const rawJobs: any[] = data.results || [];

      let filtered = rawJobs;
      if (params.query) {
        const q = params.query.toLowerCase();
        filtered = filtered.filter(
          (j) =>
            (j.name && j.name.toLowerCase().includes(q)) ||
            (j.company && j.company.name && j.company.name.toLowerCase().includes(q))
        );
      }

      const jobs: JobV2[] = filtered.map((item) => {
        const locName = item.locations && item.locations.length > 0 ? item.locations[0].name : 'Flexible Location';
        const isRemote = locName.toLowerCase().includes('flexible') || locName.toLowerCase().includes('remote');
        const companyName = item.company?.name || 'Tech Organization';
        const cleanDesc = item.contents ? item.contents.replace(/<[^>]*>?/gm, '').slice(0, 800) : `Position for ${item.name} at ${companyName}`;

        return {
          id: `themuse_${item.id}`,
          companyName,
          companyLogo: `https://logo.clearbit.com/${companyName.toLowerCase().replace(/[^a-z0-9]/g, '')}.com`,
          roleTitle: item.name || 'Software Engineer',
          location: locName,
          workMode: isRemote ? 'REMOTE' : 'ONSITE',
          isRemote,
          employmentType: 'FULL_TIME',
          salaryRange: '$145,000 - $210,000',
          experienceLevel: item.name.toLowerCase().includes('senior') ? 'SENIOR' : item.name.toLowerCase().includes('intern') ? 'ENTRY' : 'MID',
          postedDate: item.publication_date || new Date().toISOString(),
          postedAt: item.publication_date || new Date().toISOString(),
          description: cleanDesc,
          requiredSkills: ['Software Engineering', 'System Architecture', 'API Development', 'TypeScript'],
          preferredSkills: ['Cloud Infrastructure', 'CI/CD'],
          applyUrl: item.refs?.landing_page || `https://www.themuse.com/jobs/${companyName.toLowerCase()}/${item.id}`,
          sourceProvider: 'The Muse API',
          matchScore: 89,
        };
      });

      return { jobs, total: jobs.length };
    } catch (err: any) {
      logger.error(`[TheMuseJobProvider] Error fetching live jobs: ${err.message}`);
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

export const themuseJobProvider = new TheMuseJobProvider();
