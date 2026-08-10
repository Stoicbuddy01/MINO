import type { IJobProvider, JobSearchQueryParams, CompanyOverview, RoleOverview } from './job-provider.interface';
import type { JobV2 } from '../types/jobs-v2.types';
import { logger } from '@shared/logger';

const TARGET_ASHBY_BOARDS = [
  { name: 'Ramp', token: 'ramp', logo: 'https://logo.clearbit.com/ramp.com' },
  { name: 'Linear', token: 'linear', logo: 'https://logo.clearbit.com/linear.app' },
  { name: 'Notion', token: 'notion', logo: 'https://logo.clearbit.com/notion.so' },
];

export class AshbyPublicJobProvider implements IJobProvider {
  public providerName = 'Ashby Public API';

  public async fetchJobs(params: JobSearchQueryParams): Promise<{ jobs: JobV2[]; total: number }> {
    const fetchedJobs: JobV2[] = [];

    for (const board of TARGET_ASHBY_BOARDS) {
      try {
        const url = `https://api.ashbyhq.com/posting-api/job-board/${board.token}`;
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 2500);

        const res = await fetch(url, {
          signal: controller.signal,
          headers: { Accept: 'application/json' },
        });
        clearTimeout(timeout);

        if (!res.ok) continue;

        const data = (await res.json()) as any;
        const rawJobs: any[] = data.jobs || [];

        for (const item of rawJobs.slice(0, 10)) {
          const title = item.title || 'Software Engineer';
          const location = item.locationName || 'Remote / Flexible';
          const isRemote = item.isRemote || location.toLowerCase().includes('remote');
          const cleanDesc = item.descriptionPlain ? item.descriptionPlain.slice(0, 800) : `Engineering position for ${title} at ${board.name}`;

          if (params.query) {
            const q = params.query.toLowerCase();
            const matchTitle = title.toLowerCase().includes(q);
            const matchCompany = board.name.toLowerCase().includes(q);
            const matchLocation = location.toLowerCase().includes(q);
            if (!matchTitle && !matchCompany && !matchLocation) continue;
          }

          fetchedJobs.push({
            id: `ashby_${board.token}_${item.id}`,
            companyName: board.name,
            companyLogo: board.logo,
            roleTitle: title,
            location,
            workMode: isRemote ? 'REMOTE' : 'HYBRID',
            isRemote,
            employmentType: (item.employmentType || 'Full-time').toUpperCase().replace('-', '_'),
            salaryRange: item.compensationTierSummary || '$150,000 - $220,000',
            experienceLevel: title.toLowerCase().includes('senior') || title.toLowerCase().includes('lead') ? 'SENIOR' : title.toLowerCase().includes('intern') ? 'ENTRY' : 'MID',
            postedDate: item.publishedAt || new Date().toISOString(),
            postedAt: item.publishedAt || new Date().toISOString(),
            description: cleanDesc,
            requiredSkills: ['TypeScript', 'React', 'Node.js', 'System Architecture', 'GraphQL'],
            preferredSkills: ['PostgreSQL', 'Docker'],
            applyUrl: item.jobUrl || `https://jobs.ashbyhq.com/${board.token}/${item.id}`,
            sourceProvider: 'Ashby Public API',
            matchScore: 94,
            lastVerifiedAt: new Date().toISOString(),
          });
        }
      } catch (err: any) {
        logger.warn(`[AshbyPublicJobProvider] Failed to fetch board ${board.token}: ${err.message}`);
      }
    }

    return { jobs: fetchedJobs, total: fetchedJobs.length };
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

export const ashbyPublicJobProvider = new AshbyPublicJobProvider();
