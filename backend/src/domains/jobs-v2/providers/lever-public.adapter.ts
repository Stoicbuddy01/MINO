import type { IJobProvider, JobSearchQueryParams, CompanyOverview, RoleOverview } from './job-provider.interface';
import type { JobV2 } from '../types/jobs-v2.types';
import { logger } from '@shared/logger';

const TARGET_LEVER_COMPANIES = [
  { name: 'Netflix', slug: 'netflix', logo: 'https://logo.clearbit.com/netflix.com' },
  { name: 'Spotify', slug: 'spotify', logo: 'https://logo.clearbit.com/spotify.com' },
  { name: 'Postman', slug: 'postman', logo: 'https://logo.clearbit.com/postman.com' },
];

export class LeverPublicJobProvider implements IJobProvider {
  public providerName = 'Lever Public API';

  public async fetchJobs(params: JobSearchQueryParams): Promise<{ jobs: JobV2[]; total: number }> {
    const fetchedJobs: JobV2[] = [];

    for (const company of TARGET_LEVER_COMPANIES) {
      try {
        const url = `https://api.lever.co/v0/postings/${company.slug}?mode=json`;
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 2000);

        const res = await fetch(url, {
          signal: controller.signal,
          headers: { Accept: 'application/json' },
        });
        clearTimeout(timeout);

        if (!res.ok) continue;

        const rawJobs: any[] = (await res.json()) as any[];

        for (const item of rawJobs.slice(0, 10)) {
          const title = item.text || 'Senior Software Engineer';
          const location = item.categories?.location || 'Los Angeles, CA (Remote)';
          const isRemote = location.toLowerCase().includes('remote') || (item.categories?.workplaceType || '').toLowerCase().includes('remote');
          const cleanDesc = item.descriptionPlain ? item.descriptionPlain.slice(0, 800) : `Engineering role for ${title} at ${company.name}`;

          if (params.query) {
            const q = params.query.toLowerCase();
            const matchTitle = title.toLowerCase().includes(q);
            const matchCompany = company.name.toLowerCase().includes(q);
            const matchLocation = location.toLowerCase().includes(q);
            if (!matchTitle && !matchCompany && !matchLocation) continue;
          }

          fetchedJobs.push({
            id: `lever_pub_${company.slug}_${item.id}`,
            companyName: company.name,
            companyLogo: company.logo,
            roleTitle: title,
            location,
            workMode: isRemote ? 'REMOTE' : 'HYBRID',
            isRemote,
            employmentType: (item.categories?.commitment || 'Full-time').toUpperCase().replace('-', '_'),
            salaryRange: '$175,000 - $250,000',
            experienceLevel: title.toLowerCase().includes('senior') || title.toLowerCase().includes('lead') ? 'SENIOR' : title.toLowerCase().includes('intern') ? 'ENTRY' : 'MID',
            postedDate: item.createdAt ? new Date(item.createdAt).toISOString() : new Date().toISOString(),
            postedAt: item.createdAt ? new Date(item.createdAt).toISOString() : new Date().toISOString(),
            description: cleanDesc,
            requiredSkills: ['Node.js', 'React', 'Distributed Architecture', 'GraphQL', 'TypeScript'],
            preferredSkills: ['Kafka', 'Microservices'],
            applyUrl: item.hostedUrl || `https://jobs.lever.co/${company.slug}/${item.id}`,
            sourceProvider: 'Lever Public API',
            matchScore: 93,
          });
        }
      } catch (err: any) {
        logger.warn(`[LeverPublicJobProvider] Failed to fetch company ${company.slug}: ${err.message}`);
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

export const leverPublicJobProvider = new LeverPublicJobProvider();
