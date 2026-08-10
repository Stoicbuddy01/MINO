import type { IJobProvider, JobSearchQueryParams, CompanyOverview, RoleOverview } from './job-provider.interface';
import type { JobV2 } from '../types/jobs-v2.types';
import { logger } from '@shared/logger';

export class RemotiveJobProvider implements IJobProvider {
  public providerName = 'Remotive API';

  public async fetchJobs(params: JobSearchQueryParams): Promise<{ jobs: JobV2[]; total: number }> {
    try {
      const searchUrl = new URL('https://remotive.com/api/remote-jobs');
      if (params.query) {
        searchUrl.searchParams.append('search', params.query);
      } else {
        searchUrl.searchParams.append('category', 'software-dev');
        searchUrl.searchParams.append('limit', '25');
      }

      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 3000);

      const res = await fetch(searchUrl.toString(), {
        signal: controller.signal,
        headers: { Accept: 'application/json' },
      });
      clearTimeout(timeout);

      if (!res.ok) {
        logger.warn(`[RemotiveJobProvider] HTTP error: ${res.status}`);
        return { jobs: [], total: 0 };
      }

      const data = (await res.json()) as any;
      const rawJobs: any[] = data.jobs || [];

      const jobs: JobV2[] = rawJobs.map((item) => {
        const skills = Array.isArray(item.tags) ? item.tags : ['Software Engineering', 'JavaScript', 'TypeScript'];
        const cleanDesc = item.description ? item.description.replace(/<[^>]*>?/gm, '').slice(0, 800) : `Remote job posting for ${item.title} at ${item.company_name}`;

        return {
          id: `remotive_${item.id}`,
          companyName: item.company_name || 'Tech Company',
          companyLogo: item.company_logo || `https://logo.clearbit.com/${(item.company_name || 'tech').toLowerCase().replace(/[^a-z0-9]/g, '')}.com`,
          logoUrl: item.company_logo,
          roleTitle: item.title || 'Software Engineer',
          location: item.candidate_required_location || 'Remote',
          workMode: 'REMOTE',
          isRemote: true,
          employmentType: (item.job_type || 'full_time').toUpperCase().replace('-', '_'),
          salaryRange: item.salary || '$130,000 - $190,000',
          experienceLevel: item.title.toLowerCase().includes('senior') || item.title.toLowerCase().includes('lead') ? 'SENIOR' : 'MID',
          postedDate: item.publication_date || new Date().toISOString(),
          postedAt: item.publication_date || new Date().toISOString(),
          description: cleanDesc,
          requiredSkills: skills.slice(0, 5),
          preferredSkills: skills.slice(5, 9),
          applyUrl: item.url,
          sourceProvider: 'Remotive API',
          matchScore: 88,
        };
      });

      return { jobs, total: jobs.length };
    } catch (err: any) {
      logger.error(`[RemotiveJobProvider] Error fetching live jobs: ${err.message}`);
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

export const remotiveJobProvider = new RemotiveJobProvider();
