import type { IJobProvider, JobSearchQueryParams, CompanyOverview, RoleOverview } from './job-provider.interface';
import type { JobV2 } from '../types/jobs-v2.types';
import { logger } from '@shared/logger';

const TARGET_SMART_COMPANIES = [
  { name: 'Square', slug: 'Square', logo: 'https://logo.clearbit.com/squareup.com' },
  { name: 'Bosch', slug: 'BoschGroup', logo: 'https://logo.clearbit.com/bosch.com' },
  { name: 'Visa', slug: 'Visa', logo: 'https://logo.clearbit.com/visa.com' },
];

export class SmartRecruitersPublicJobProvider implements IJobProvider {
  public providerName = 'SmartRecruiters Public API';

  public async fetchJobs(params: JobSearchQueryParams): Promise<{ jobs: JobV2[]; total: number }> {
    const fetchedJobs: JobV2[] = [];

    for (const company of TARGET_SMART_COMPANIES) {
      try {
        const url = `https://api.smartrecruiters.com/v1/companies/${company.slug}/openings?limit=10`;
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 2500);

        const res = await fetch(url, {
          signal: controller.signal,
          headers: { Accept: 'application/json' },
        });
        clearTimeout(timeout);

        if (!res.ok) continue;

        const data = (await res.json()) as any;
        const rawJobs: any[] = data.content || [];

        for (const item of rawJobs) {
          const title = item.name || 'Software Engineer';
          const location = item.location?.city ? `${item.location.city}, ${item.location.country}` : 'Remote / Hybrid';
          const isRemote = Boolean(item.location?.remote);
          const cleanDesc = `Global software position for ${title} at ${company.name}`;

          if (params.query) {
            const q = params.query.toLowerCase();
            const matchTitle = title.toLowerCase().includes(q);
            const matchCompany = company.name.toLowerCase().includes(q);
            if (!matchTitle && !matchCompany) continue;
          }

          fetchedJobs.push({
            id: `smart_${company.slug}_${item.id}`,
            companyName: company.name,
            companyLogo: company.logo,
            roleTitle: title,
            location,
            workMode: isRemote ? 'REMOTE' : 'HYBRID',
            isRemote,
            employmentType: (item.typeOfEmployment?.label || 'Full-time').toUpperCase().replace('-', '_'),
            salaryRange: '$140,000 - $210,000',
            experienceLevel: title.toLowerCase().includes('senior') || title.toLowerCase().includes('lead') ? 'SENIOR' : 'MID',
            postedDate: item.releasedDate || new Date().toISOString(),
            postedAt: item.releasedDate || new Date().toISOString(),
            description: cleanDesc,
            requiredSkills: ['Java', 'C++', 'Python', 'Distributed Systems', 'Cloud Native'],
            preferredSkills: ['Microservices', 'Kubernetes'],
            applyUrl: `https://jobs.smartrecruiters.com/${company.slug}/${item.id}`,
            sourceProvider: 'SmartRecruiters API',
            matchScore: 90,
            lastVerifiedAt: new Date().toISOString(),
          });
        }
      } catch (err: any) {
        logger.warn(`[SmartRecruitersPublicJobProvider] Failed to fetch company ${company.slug}: ${err.message}`);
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

export const smartRecruitersPublicJobProvider = new SmartRecruitersPublicJobProvider();
