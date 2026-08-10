import type { IJobConnector, DiscoveredJob, ConnectorHealth } from './connector.interface';
import { logger } from '@shared/logger';

// Helper to create ATS board connectors (Greenhouse, Lever, Ashby, etc.)
function createATSConnector(config: {
  connectorId: string;
  connectorName: string;
  companies: { slug: string; name: string }[];
  fetchCompanyJobs: (slug: string, name: string) => Promise<DiscoveredJob[]>;
}): IJobConnector & { lastSuccessAt?: string; lastError?: string; totalDiscovered: number; latencies: number[] } {
  return {
    connectorId: config.connectorId,
    connectorName: config.connectorName,
    lastSuccessAt: undefined,
    lastError: undefined,
    totalDiscovered: 0,
    latencies: [] as number[],

    async discoverJobs(): Promise<DiscoveredJob[]> {
      const start = Date.now();
      const allJobs: DiscoveredJob[] = [];
      for (const co of config.companies) {
        try {
          const jobs = await config.fetchCompanyJobs(co.slug, co.name);
          allJobs.push(...jobs);
        } catch (err: any) {
          logger.warn(`[${config.connectorName}] Failed for ${co.name}: ${err.message}`);
        }
      }
      this.lastSuccessAt = new Date().toISOString();
      this.totalDiscovered += allJobs.length;
      this.latencies.push(Date.now() - start);
      logger.info(`[${config.connectorName}] Discovered ${allJobs.length} jobs from ${config.companies.length} companies`);
      return allJobs;
    },

    async healthCheck(): Promise<ConnectorHealth> {
      const avg = this.latencies.length > 0 ? Math.round(this.latencies.reduce((a: number, b: number) => a + b, 0) / this.latencies.length) : 0;
      return { connectorId: this.connectorId, connectorName: this.connectorName, status: this.lastSuccessAt ? 'HEALTHY' : 'DOWN', lastSuccessAt: this.lastSuccessAt, lastErrorMessage: this.lastError, averageLatencyMs: avg, totalJobsDiscovered: this.totalDiscovered };
    },
  };
}

// ═══════════════════════════════════════════════════════════════
// Greenhouse Public Board Connector
// ═══════════════════════════════════════════════════════════════
async function fetchGreenhouseJobs(slug: string, companyName: string): Promise<DiscoveredJob[]> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 3000);
  const res = await fetch(`https://boards-api.greenhouse.io/v1/boards/${slug}/jobs?content=true`, { signal: controller.signal });
  clearTimeout(timeout);
  if (!res.ok) return [];
  const data = (await res.json()) as any;
  return (data.jobs || []).slice(0, 15).map((j: any) => ({
    externalId: `gh_${slug}_${j.id}`,
    companyName,
    roleTitle: j.title,
    location: j.location?.name || 'Remote',
    isRemote: /remote/i.test(j.location?.name || ''),
    workMode: /remote/i.test(j.location?.name || '') ? 'REMOTE' as const : 'HYBRID' as const,
    employmentType: 'FULL_TIME',
    experienceLevel: /senior|lead|principal/i.test(j.title) ? 'SENIOR' : 'MID',
    description: j.content ? j.content.replace(/<[^>]*>?/gm, '').slice(0, 1200) : '',
    requiredSkills: [],
    applyUrl: j.absolute_url || `https://boards.greenhouse.io/${slug}/jobs/${j.id}`,
    postedDate: j.updated_at,
  }));
}

export const greenhouseConnector = createATSConnector({
  connectorId: 'greenhouse',
  connectorName: 'Greenhouse Public Boards',
  companies: [
    { slug: 'cloudflare', name: 'Cloudflare' },
    { slug: 'figma', name: 'Figma' },
    { slug: 'stripe', name: 'Stripe' },
    { slug: 'vercel', name: 'Vercel' },
    { slug: 'airbnb', name: 'Airbnb' },
    { slug: 'discord', name: 'Discord' },
  ],
  fetchCompanyJobs: fetchGreenhouseJobs,
});

// ═══════════════════════════════════════════════════════════════
// Lever Public Board Connector
// ═══════════════════════════════════════════════════════════════
async function fetchLeverJobs(slug: string, companyName: string): Promise<DiscoveredJob[]> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 3000);
  const res = await fetch(`https://api.lever.co/v0/postings/${slug}?mode=json`, { signal: controller.signal });
  clearTimeout(timeout);
  if (!res.ok) return [];
  const data = (await res.json()) as any[];
  return (data || []).slice(0, 15).map((j: any) => ({
    externalId: `lever_${slug}_${j.id}`,
    companyName,
    roleTitle: j.text || 'Engineer',
    location: j.categories?.location || 'Remote',
    isRemote: /remote/i.test(j.categories?.location || ''),
    workMode: /remote/i.test(j.categories?.location || '') ? 'REMOTE' as const : 'HYBRID' as const,
    employmentType: j.categories?.commitment || 'FULL_TIME',
    experienceLevel: /senior|lead|principal/i.test(j.text || '') ? 'SENIOR' : 'MID',
    description: j.descriptionPlain?.slice(0, 1200) || '',
    requiredSkills: [],
    applyUrl: j.hostedUrl || j.applyUrl || `https://jobs.lever.co/${slug}/${j.id}`,
    postedDate: j.createdAt ? new Date(j.createdAt).toISOString() : undefined,
  }));
}

export const leverConnector = createATSConnector({
  connectorId: 'lever',
  connectorName: 'Lever Public Boards',
  companies: [
    { slug: 'netflix', name: 'Netflix' },
    { slug: 'spotify', name: 'Spotify' },
    { slug: 'postman', name: 'Postman' },
  ],
  fetchCompanyJobs: fetchLeverJobs,
});

// ═══════════════════════════════════════════════════════════════
// Ashby Public Board Connector
// ═══════════════════════════════════════════════════════════════
async function fetchAshbyJobs(slug: string, companyName: string): Promise<DiscoveredJob[]> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 3000);
  const res = await fetch(`https://api.ashbyhq.com/posting-api/job-board/${slug}`, { signal: controller.signal });
  clearTimeout(timeout);
  if (!res.ok) return [];
  const data = (await res.json()) as any;
  return (data.jobs || []).slice(0, 15).map((j: any) => ({
    externalId: `ashby_${slug}_${j.id}`,
    companyName,
    roleTitle: j.title || 'Engineer',
    location: j.location || 'Remote',
    isRemote: /remote/i.test(j.location || ''),
    workMode: /remote/i.test(j.location || '') ? 'REMOTE' as const : 'HYBRID' as const,
    employmentType: j.employmentType || 'FULL_TIME',
    experienceLevel: /senior|lead|principal/i.test(j.title || '') ? 'SENIOR' : 'MID',
    description: j.descriptionHtml ? j.descriptionHtml.replace(/<[^>]*>?/gm, '').slice(0, 1200) : '',
    requiredSkills: [],
    applyUrl: j.jobUrl || `https://jobs.ashbyhq.com/${slug}/${j.id}`,
    postedDate: j.publishedAt,
  }));
}

export const ashbyConnector = createATSConnector({
  connectorId: 'ashby',
  connectorName: 'Ashby Public Boards',
  companies: [
    { slug: 'ramp', name: 'Ramp' },
    { slug: 'linear', name: 'Linear' },
    { slug: 'notion', name: 'Notion' },
  ],
  fetchCompanyJobs: fetchAshbyJobs,
});

// ═══════════════════════════════════════════════════════════════
// SmartRecruiters Public Connector
// ═══════════════════════════════════════════════════════════════
async function fetchSmartRecruitersJobs(slug: string, companyName: string): Promise<DiscoveredJob[]> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 3000);
  const res = await fetch(`https://api.smartrecruiters.com/v1/companies/${slug}/postings`, { signal: controller.signal });
  clearTimeout(timeout);
  if (!res.ok) return [];
  const data = (await res.json()) as any;
  return (data.content || []).slice(0, 15).map((j: any) => ({
    externalId: `sr_${slug}_${j.id}`,
    companyName,
    roleTitle: j.name || 'Engineer',
    location: j.location?.city ? `${j.location.city}, ${j.location.country}` : 'Remote',
    isRemote: j.location?.remote === true,
    workMode: j.location?.remote ? 'REMOTE' as const : 'ONSITE' as const,
    employmentType: j.typeOfEmployment || 'FULL_TIME',
    experienceLevel: j.experienceLevel || (/senior|lead/i.test(j.name || '') ? 'SENIOR' : 'MID'),
    description: '',
    requiredSkills: [],
    applyUrl: j.ref || `https://jobs.smartrecruiters.com/${slug}/${j.id}`,
    postedDate: j.releasedDate,
  }));
}

export const smartRecruitersConnector = createATSConnector({
  connectorId: 'smartrecruiters',
  connectorName: 'SmartRecruiters Public API',
  companies: [
    { slug: 'Square', name: 'Square' },
    { slug: 'Bosch', name: 'Bosch' },
    { slug: 'Visa', name: 'Visa' },
  ],
  fetchCompanyJobs: fetchSmartRecruitersJobs,
});

// ═══════════════════════════════════════════════════════════════
// Workable Public Connector
// ═══════════════════════════════════════════════════════════════
async function fetchWorkableJobs(slug: string, companyName: string): Promise<DiscoveredJob[]> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 3000);
  const res = await fetch(`https://apply.workable.com/api/v1/widget/accounts/${slug}`, {
    signal: controller.signal, method: 'GET',
  });
  clearTimeout(timeout);
  if (!res.ok) return [];
  const data = (await res.json()) as any;
  return (data.jobs || []).slice(0, 15).map((j: any) => ({
    externalId: `workable_${slug}_${j.shortcode}`,
    companyName,
    roleTitle: j.title || 'Engineer',
    location: j.location?.city ? `${j.location.city}, ${j.location.country_code}` : j.location?.location_str || 'Remote',
    isRemote: j.location?.telecommuting === true,
    workMode: j.location?.telecommuting ? 'REMOTE' as const : 'ONSITE' as const,
    employmentType: j.employment_type || 'FULL_TIME',
    experienceLevel: /senior|lead/i.test(j.title || '') ? 'SENIOR' : 'MID',
    description: '',
    requiredSkills: [],
    applyUrl: j.url || `https://apply.workable.com/${slug}/j/${j.shortcode}`,
    postedDate: j.published_on,
  }));
}

export const workableConnector = createATSConnector({
  connectorId: 'workable',
  connectorName: 'Workable Public Boards',
  companies: [
    { slug: 'sentry-io', name: 'Sentry' },
    { slug: 'intercom', name: 'Intercom' },
  ],
  fetchCompanyJobs: fetchWorkableJobs,
});

// ═══════════════════════════════════════════════════════════════
// Recruitee Public Connector
// ═══════════════════════════════════════════════════════════════
async function fetchRecruiteeJobs(slug: string, companyName: string): Promise<DiscoveredJob[]> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 3000);
  const res = await fetch(`https://${slug}.recruitee.com/api/offers`, { signal: controller.signal });
  clearTimeout(timeout);
  if (!res.ok) return [];
  const data = (await res.json()) as any;
  return (data.offers || []).slice(0, 15).map((j: any) => ({
    externalId: `recruitee_${slug}_${j.id}`,
    companyName,
    roleTitle: j.title || 'Engineer',
    location: j.location || 'Remote',
    isRemote: /remote/i.test(j.location || ''),
    workMode: /remote/i.test(j.location || '') ? 'REMOTE' as const : 'ONSITE' as const,
    employmentType: j.employment_type_code || 'FULL_TIME',
    experienceLevel: /senior|lead/i.test(j.title || '') ? 'SENIOR' : 'MID',
    description: j.description ? j.description.replace(/<[^>]*>?/gm, '').slice(0, 1200) : '',
    requiredSkills: [],
    applyUrl: j.careers_url || `https://${slug}.recruitee.com/o/${j.slug}`,
    postedDate: j.published_at,
  }));
}

export const recruiteeConnector = createATSConnector({
  connectorId: 'recruitee',
  connectorName: 'Recruitee Public Boards',
  companies: [
    { slug: 'hotjar', name: 'Hotjar' },
    { slug: 'bunq', name: 'Bunq' },
  ],
  fetchCompanyJobs: fetchRecruiteeJobs,
});

// ═══════════════════════════════════════════════════════════════
// The Muse Connector
// ═══════════════════════════════════════════════════════════════
export class TheMuseConnector implements IJobConnector {
  connectorId = 'themuse';
  connectorName = 'The Muse API';
  private lastSuccessAt?: string;
  private lastError?: string;
  private totalDiscovered = 0;
  private latencies: number[] = [];

  async discoverJobs(): Promise<DiscoveredJob[]> {
    const start = Date.now();
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 4000);
      const res = await fetch('https://www.themuse.com/api/public/jobs?category=Engineering&page=0&descending=true', { signal: controller.signal });
      clearTimeout(timeout);
      if (!res.ok) { this.lastError = `HTTP ${res.status}`; return []; }
      const data = (await res.json()) as any;
      const jobs: DiscoveredJob[] = (data.results || []).slice(0, 25).map((j: any) => ({
        externalId: `muse_${j.id}`,
        companyName: j.company?.name || 'Tech Company',
        roleTitle: j.name || 'Engineer',
        location: j.locations?.map((l: any) => l.name).join(', ') || 'Remote',
        isRemote: (j.locations || []).some((l: any) => /remote|flexible/i.test(l.name || '')),
        workMode: (j.locations || []).some((l: any) => /remote/i.test(l.name || '')) ? 'REMOTE' as const : 'ONSITE' as const,
        employmentType: j.type || 'FULL_TIME',
        experienceLevel: j.levels?.some((l: any) => /senior/i.test(l.name || '')) ? 'SENIOR' : 'MID',
        description: j.contents ? j.contents.replace(/<[^>]*>?/gm, '').slice(0, 1200) : '',
        requiredSkills: j.categories?.map((c: any) => c.name) || [],
        applyUrl: j.refs?.landing_page || `https://www.themuse.com/jobs/${j.id}`,
        postedDate: j.publication_date,
      }));
      this.lastSuccessAt = new Date().toISOString();
      this.totalDiscovered += jobs.length;
      this.latencies.push(Date.now() - start);
      logger.info(`[TheMuseConnector] Discovered ${jobs.length} jobs`);
      return jobs;
    } catch (err: any) {
      this.lastError = err.message;
      this.latencies.push(Date.now() - start);
      logger.warn(`[TheMuseConnector] Failed: ${err.message}`);
      return [];
    }
  }

  async healthCheck(): Promise<ConnectorHealth> {
    const avg = this.latencies.length > 0 ? Math.round(this.latencies.reduce((a, b) => a + b, 0) / this.latencies.length) : 0;
    return { connectorId: this.connectorId, connectorName: this.connectorName, status: this.lastSuccessAt ? 'HEALTHY' : 'DOWN', lastSuccessAt: this.lastSuccessAt, lastErrorMessage: this.lastError, averageLatencyMs: avg, totalJobsDiscovered: this.totalDiscovered };
  }
}
export const themuseConnector = new TheMuseConnector();
