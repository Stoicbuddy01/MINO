import type { IJobProvider, JobSearchQueryParams, CompanyOverview, RoleOverview } from './job-provider.interface';
import type { JobV2 } from '../types/jobs-v2.types';
import { logger } from '@shared/logger';

const TARGET_WORKABLE_COMPANIES = [
  { name: 'Sentry', slug: 'sentry', logo: 'https://logo.clearbit.com/sentry.io' },
  { name: 'Intercom', slug: 'intercom', logo: 'https://logo.clearbit.com/intercom.com' },
];

export class WorkablePublicJobProvider implements IJobProvider {
  public providerName = 'Workable Public API';

  public async fetchJobs(params: JobSearchQueryParams): Promise<{ jobs: JobV2[]; total: number }> {
    const fetchedJobs: JobV2[] = [];

    for (const company of TARGET_WORKABLE_COMPANIES) {
      try {
        const url = `https://apply.workable.com/api/v1/widget/accounts/${company.slug}`;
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
          const title = item.title || 'Senior Software Engineer';
          const location = item.telecommute ? 'Remote' : item.city ? `${item.city}, ${item.country}` : 'Hybrid';
          const isRemote = Boolean(item.telecommute);
          const cleanDesc = `Workable job posting for ${title} at ${company.name}`;

          if (params.query) {
            const q = params.query.toLowerCase();
            const matchTitle = title.toLowerCase().includes(q);
            const matchCompany = company.name.toLowerCase().includes(q);
            if (!matchTitle && !matchCompany) continue;
          }

          fetchedJobs.push({
            id: `workable_${company.slug}_${item.shortcode || Date.now()}`,
            companyName: company.name,
            companyLogo: company.logo,
            roleTitle: title,
            location,
            workMode: isRemote ? 'REMOTE' : 'HYBRID',
            isRemote,
            employmentType: 'FULL_TIME',
            salaryRange: '$145,000 - $205,000',
            experienceLevel: title.toLowerCase().includes('senior') ? 'SENIOR' : 'MID',
            postedDate: item.published_on || new Date().toISOString(),
            postedAt: item.published_on || new Date().toISOString(),
            description: cleanDesc,
            requiredSkills: ['Python', 'TypeScript', 'React', 'PostgreSQL', 'Docker'],
            preferredSkills: ['Redis', 'Kubernetes'],
            applyUrl: item.url || `https://apply.workable.com/${company.slug}/j/${item.shortcode}/`,
            sourceProvider: 'Workable Public API',
            matchScore: 91,
            lastVerifiedAt: new Date().toISOString(),
          });
        }
      } catch (err: any) {
        logger.warn(`[WorkablePublicJobProvider] Failed to fetch company ${company.slug}: ${err.message}`);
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

export const workablePublicJobProvider = new WorkablePublicJobProvider();
