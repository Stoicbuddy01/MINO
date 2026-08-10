import type { IJobConnector, DiscoveredJob, ConnectorHealth } from './connector.interface';
import { logger } from '@shared/logger';

export class RemotiveConnector implements IJobConnector {
  connectorId = 'remotive';
  connectorName = 'Remotive API';
  private lastSuccessAt?: string;
  private lastError?: string;
  private totalDiscovered = 0;
  private latencies: number[] = [];

  async discoverJobs(): Promise<DiscoveredJob[]> {
    const start = Date.now();
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 4000);
      const res = await fetch('https://remotive.com/api/remote-jobs?category=software-dev&limit=50', {
        signal: controller.signal,
        headers: { Accept: 'application/json' },
      });
      clearTimeout(timeout);
      if (!res.ok) { this.lastError = `HTTP ${res.status}`; return []; }
      const data = (await res.json()) as any;
      const rawJobs: any[] = data.jobs || [];
      const jobs: DiscoveredJob[] = rawJobs.map((item) => ({
        externalId: String(item.id),
        companyName: item.company_name || 'Tech Company',
        companyLogo: item.company_logo || undefined,
        roleTitle: item.title || 'Software Engineer',
        location: item.candidate_required_location || 'Remote',
        isRemote: true,
        workMode: 'REMOTE' as const,
        employmentType: (item.job_type || 'full_time').toUpperCase().replace('-', '_'),
        salaryRange: item.salary || undefined,
        experienceLevel: /senior|lead|principal|staff/i.test(item.title) ? 'SENIOR' : /intern|junior|entry/i.test(item.title) ? 'ENTRY' : 'MID',
        description: item.description ? item.description.replace(/<[^>]*>?/gm, '').slice(0, 1200) : '',
        requiredSkills: Array.isArray(item.tags) ? item.tags.slice(0, 8) : [],
        applyUrl: item.url || `https://remotive.com/remote-jobs/${item.id}`,
        postedDate: item.publication_date,
      }));
      this.lastSuccessAt = new Date().toISOString();
      this.totalDiscovered += jobs.length;
      this.latencies.push(Date.now() - start);
      logger.info(`[RemotiveConnector] Discovered ${jobs.length} jobs`);
      return jobs;
    } catch (err: any) {
      this.lastError = err.message;
      this.latencies.push(Date.now() - start);
      logger.warn(`[RemotiveConnector] Failed: ${err.message}`);
      return [];
    }
  }

  async healthCheck(): Promise<ConnectorHealth> {
    const avg = this.latencies.length > 0 ? Math.round(this.latencies.reduce((a, b) => a + b, 0) / this.latencies.length) : 0;
    return {
      connectorId: this.connectorId, connectorName: this.connectorName,
      status: this.lastSuccessAt ? 'HEALTHY' : 'DOWN',
      lastSuccessAt: this.lastSuccessAt, lastErrorMessage: this.lastError,
      averageLatencyMs: avg, totalJobsDiscovered: this.totalDiscovered,
    };
  }
}
export const remotiveConnector = new RemotiveConnector();
