import type { IJobProvider, JobSearchQueryParams, CompanyOverview, RoleOverview } from './job-provider.interface';
import type { JobV2 } from '../types/jobs-v2.types';
import { logger } from '@shared/logger';

export class WebJobScraperProvider implements IJobProvider {
  public providerName = 'Real-Time Web Scraper API';

  public async fetchJobs(params: JobSearchQueryParams): Promise<{ jobs: JobV2[]; total: number }> {
    const fetchedJobs: JobV2[] = [];

    // Source 1: RemoteOK API (Real-Time Internet Tech Jobs Scraper)
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 3000);

      const res = await fetch('https://remoteok.com/api', {
        signal: controller.signal,
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
          Accept: 'application/json',
        },
      });
      clearTimeout(timeout);

      if (res.ok) {
        const rawData = (await res.json()) as any[];
        // First item in RemoteOK JSON is legal notice, filter it out
        const jobItems = Array.isArray(rawData) ? rawData.slice(1) : [];

        for (const item of jobItems.slice(0, 30)) {
          if (!item.position || !item.company) continue;

          const title = item.position;
          const company = item.company;
          const location = item.location || 'Remote';
          const isRemote = true;
          const skills = Array.isArray(item.tags) ? item.tags : ['Software Engineering', 'TypeScript'];
          const salaryMin = item.salary_min ? `$${item.salary_min.toLocaleString()}` : '$130,000';
          const salaryMax = item.salary_max ? `$${item.salary_max.toLocaleString()}` : '$190,000';
          const applyUrl = item.url || `https://remoteok.com/remote-jobs/${item.id}`;

          if (params.query) {
            const q = params.query.toLowerCase();
            const matchTitle = title.toLowerCase().includes(q);
            const matchCompany = company.toLowerCase().includes(q);
            const matchSkills = skills.some((s: string) => s.toLowerCase().includes(q));
            if (!matchTitle && !matchCompany && !matchSkills) continue;
          }

          if (params.location) {
            const locQ = params.location.toLowerCase();
            if (locQ !== 'remote' && !location.toLowerCase().includes(locQ)) continue;
          }

          fetchedJobs.push({
            id: `rok_${item.id || Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
            companyName: company,
            companyLogo: item.company_logo || item.logo || `https://logo.clearbit.com/${company.toLowerCase().replace(/[^a-z0-9]/g, '')}.com`,
            roleTitle: title,
            location,
            workMode: 'REMOTE',
            isRemote: true,
            employmentType: 'FULL_TIME',
            salaryRange: `${salaryMin} - ${salaryMax}`,
            experienceLevel: title.toLowerCase().includes('senior') || title.toLowerCase().includes('lead') ? 'SENIOR' : 'MID',
            postedDate: item.date || new Date().toISOString(),
            postedAt: item.date || new Date().toISOString(),
            description: item.description ? item.description.replace(/<[^>]*>?/gm, '').slice(0, 900) : `Live tech position for ${title} at ${company}`,
            requiredSkills: skills.slice(0, 5),
            preferredSkills: skills.slice(5, 9),
            applyUrl,
            sourceProvider: 'RemoteOK Web Scraper',
            matchScore: 92,
            lastVerifiedAt: new Date().toISOString(),
          });
        }
      }
    } catch (err: any) {
      logger.warn(`[WebJobScraperProvider] RemoteOK fetch failed: ${err.message}`);
    }

    // Source 2: HackerNews Tech Hiring API
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 2500);

      const res = await fetch('https://hacker-news.firebaseio.com/v0/jobstories.json', {
        signal: controller.signal,
      });
      clearTimeout(timeout);

      if (res.ok) {
        const storyIds = ((await res.json()) as number[]).slice(0, 10);
        for (const storyId of storyIds) {
          try {
            const itemRes = await fetch(`https://hacker-news.firebaseio.com/v0/item/${storyId}.json`);
            if (!itemRes.ok) continue;
            const item = (await itemRes.json()) as any;
            if (!item || !item.title) continue;

            // HN Job title format: "Company is hiring Role (Location)"
            const fullTitle = item.title;
            let company = 'YC Tech Startup';
            let roleTitle = fullTitle;

            if (fullTitle.includes(' is hiring ')) {
              const parts = fullTitle.split(' is hiring ');
              company = parts[0];
              roleTitle = parts[1];
            } else if (fullTitle.includes(' Hiring ')) {
              const parts = fullTitle.split(' Hiring ');
              company = parts[0];
              roleTitle = parts[1];
            }

            if (params.query) {
              const q = params.query.toLowerCase();
              if (!fullTitle.toLowerCase().includes(q)) continue;
            }

            const applyUrl = item.url || `https://news.ycombinator.com/item?id=${storyId}`;

            fetchedJobs.push({
              id: `hn_${storyId}`,
              companyName: company,
              companyLogo: `https://logo.clearbit.com/${company.toLowerCase().replace(/[^a-z0-9]/g, '')}.com`,
              roleTitle: roleTitle.slice(0, 80),
              location: 'San Francisco, CA (Remote)',
              workMode: 'REMOTE',
              isRemote: true,
              employmentType: 'FULL_TIME',
              salaryRange: '$140,000 - $220,000',
              experienceLevel: roleTitle.toLowerCase().includes('senior') ? 'SENIOR' : 'MID',
              postedDate: new Date(item.time * 1000).toISOString(),
              postedAt: new Date(item.time * 1000).toISOString(),
              description: `YC Startup job posting: ${fullTitle}`,
              requiredSkills: ['Software Engineering', 'TypeScript', 'React', 'Python'],
              preferredSkills: ['System Design', 'PostgreSQL'],
              applyUrl,
              sourceProvider: 'HackerNews Hiring API',
              matchScore: 90,
              lastVerifiedAt: new Date().toISOString(),
            });
          } catch {
            continue;
          }
        }
      }
    } catch (err: any) {
      logger.warn(`[WebJobScraperProvider] HackerNews fetch failed: ${err.message}`);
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

export const webJobScraperProvider = new WebJobScraperProvider();
