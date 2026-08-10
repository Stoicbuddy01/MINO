import type { IJobConnector, DiscoveredJob, ConnectorHealth } from './connector.interface';
import { logger } from '@shared/logger';

export class RemoteOKConnector implements IJobConnector {
  connectorId = 'remoteok';
  connectorName = 'RemoteOK Web API';
  private lastSuccessAt?: string;
  private lastError?: string;
  private totalDiscovered = 0;
  private latencies: number[] = [];

  async discoverJobs(): Promise<DiscoveredJob[]> {
    const start = Date.now();
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 5000);
      const res = await fetch('https://remoteok.com/api', {
        signal: controller.signal,
        headers: { 'User-Agent': 'CareerOS/1.0', Accept: 'application/json' },
      });
      clearTimeout(timeout);
      if (!res.ok) { this.lastError = `HTTP ${res.status}`; return []; }
      const rawData = (await res.json()) as any[];
      const jobItems = Array.isArray(rawData) ? rawData.slice(1) : [];
      const jobs: DiscoveredJob[] = [];
      for (const item of jobItems.slice(0, 50)) {
        if (!item.position || !item.company) continue;
        const salaryMin = item.salary_min ? `$${Number(item.salary_min).toLocaleString()}` : undefined;
        const salaryMax = item.salary_max ? `$${Number(item.salary_max).toLocaleString()}` : undefined;
        const salaryRange = salaryMin && salaryMax ? `${salaryMin} - ${salaryMax}` : salaryMin || salaryMax || undefined;
        jobs.push({
          externalId: String(item.id || Date.now()),
          companyName: item.company,
          companyLogo: item.company_logo || item.logo || undefined,
          roleTitle: item.position,
          location: item.location || 'Remote (Worldwide)',
          isRemote: true,
          workMode: 'REMOTE',
          employmentType: 'FULL_TIME',
          salaryRange,
          experienceLevel: /senior|lead|principal|staff/i.test(item.position) ? 'SENIOR' : 'MID',
          description: item.description ? item.description.replace(/<[^>]*>?/gm, '').slice(0, 1200) : '',
          requiredSkills: Array.isArray(item.tags) ? item.tags.slice(0, 8) : [],
          applyUrl: item.url || `https://remoteok.com/remote-jobs/${item.id}`,
          postedDate: item.date,
        });
      }
      this.lastSuccessAt = new Date().toISOString();
      this.totalDiscovered += jobs.length;
      this.latencies.push(Date.now() - start);
      logger.info(`[RemoteOKConnector] Discovered ${jobs.length} jobs`);
      return jobs;
    } catch (err: any) {
      this.lastError = err.message;
      this.latencies.push(Date.now() - start);
      logger.warn(`[RemoteOKConnector] Failed: ${err.message}`);
      return [];
    }
  }

  async healthCheck(): Promise<ConnectorHealth> {
    const avg = this.latencies.length > 0 ? Math.round(this.latencies.reduce((a, b) => a + b, 0) / this.latencies.length) : 0;
    return { connectorId: this.connectorId, connectorName: this.connectorName, status: this.lastSuccessAt ? 'HEALTHY' : 'DOWN', lastSuccessAt: this.lastSuccessAt, lastErrorMessage: this.lastError, averageLatencyMs: avg, totalJobsDiscovered: this.totalDiscovered };
  }
}
export const remoteokConnector = new RemoteOKConnector();
