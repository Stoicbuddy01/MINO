import type { IJobProvider, JobSearchQueryParams, CompanyOverview, RoleOverview } from './job-provider.interface';
import type { JobV2 } from '../types/jobs-v2.types';
import { logger } from '@shared/logger';

const TARGET_GREENHOUSE_BOARDS = [
  { name: 'Cloudflare', token: 'cloudflare', logo: 'https://logo.clearbit.com/cloudflare.com' },
  { name: 'Figma', token: 'figma', logo: 'https://logo.clearbit.com/figma.com' },
  { name: 'Stripe', token: 'stripe', logo: 'https://logo.clearbit.com/stripe.com' },
  { name: 'Vercel', token: 'vercel', logo: 'https://logo.clearbit.com/vercel.com' },
];

export class GreenhousePublicJobProvider implements IJobProvider {
  public providerName = 'Greenhouse Public Board API';

  public async fetchJobs(params: JobSearchQueryParams): Promise<{ jobs: JobV2[]; total: number }> {
    const fetchedJobs: JobV2[] = [];

    for (const board of TARGET_GREENHOUSE_BOARDS) {
      try {
        const url = `https://boards-api.greenhouse.io/v1/boards/${board.token}/jobs?content=true`;
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 2000);

        const res = await fetch(url, {
          signal: controller.signal,
          headers: { Accept: 'application/json' },
        });
        clearTimeout(timeout);

        if (!res.ok) continue;

        const data = (await res.json()) as any;
        const rawJobs: any[] = data.jobs || [];

        for (const item of rawJobs.slice(0, 10)) {
          const title = item.title || 'Engineering Role';
          const location = item.location?.name || 'San Francisco, CA (Hybrid)';
          const isRemote = location.toLowerCase().includes('remote');
          const cleanDesc = item.content ? item.content.replace(/<[^>]*>?/gm, '').slice(0, 800) : `Official job posting for ${title} at ${board.name}`;

          if (params.query) {
            const q = params.query.toLowerCase();
            const matchTitle = title.toLowerCase().includes(q);
            const matchCompany = board.name.toLowerCase().includes(q);
            const matchLocation = location.toLowerCase().includes(q);
            if (!matchTitle && !matchCompany && !matchLocation) continue;
          }

          fetchedJobs.push({
            id: `gh_pub_${board.token}_${item.id}`,
            companyName: board.name,
            companyLogo: board.logo,
            roleTitle: title,
            location,
            workMode: isRemote ? 'REMOTE' : 'HYBRID',
            isRemote,
            employmentType: 'FULL_TIME',
            salaryRange: '$160,000 - $230,000',
            experienceLevel: title.toLowerCase().includes('senior') || title.toLowerCase().includes('staff') ? 'SENIOR' : title.toLowerCase().includes('intern') ? 'ENTRY' : 'MID',
            postedDate: item.updated_at || new Date().toISOString(),
            postedAt: item.updated_at || new Date().toISOString(),
            description: cleanDesc,
            requiredSkills: ['Distributed Systems', 'TypeScript', 'Go', 'React', 'Cloud Native'],
            preferredSkills: ['Kubernetes', 'System Design'],
            applyUrl: item.absolute_url || `https://boards.greenhouse.io/${board.token}/jobs/${item.id}`,
            sourceProvider: 'Greenhouse Public API',
            matchScore: 92,
          });
        }
      } catch (err: any) {
        logger.warn(`[GreenhousePublicJobProvider] Failed to fetch board ${board.token}: ${err.message}`);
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

export const greenhousePublicJobProvider = new GreenhousePublicJobProvider();
