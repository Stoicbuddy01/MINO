import type { IJobConnector, DiscoveredJob, ConnectorHealth } from './connector.interface';
import { logger } from '@shared/logger';

export class HackerNewsConnector implements IJobConnector {
  connectorId = 'hackernews';
  connectorName = 'HackerNews Hiring API';
  private lastSuccessAt?: string;
  private lastError?: string;
  private totalDiscovered = 0;
  private latencies: number[] = [];

  async discoverJobs(): Promise<DiscoveredJob[]> {
    const start = Date.now();
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 5000);
      const res = await fetch('https://hacker-news.firebaseio.com/v0/jobstories.json', { signal: controller.signal });
      clearTimeout(timeout);
      if (!res.ok) { this.lastError = `HTTP ${res.status}`; return []; }
      const storyIds = ((await res.json()) as number[]).slice(0, 15);
      const jobs: DiscoveredJob[] = [];
      for (const storyId of storyIds) {
        try {
          const itemRes = await fetch(`https://hacker-news.firebaseio.com/v0/item/${storyId}.json`);
          if (!itemRes.ok) continue;
          const item = (await itemRes.json()) as any;
          if (!item || !item.title) continue;
          const fullTitle = item.title;
          let company = 'YC Startup';
          let roleTitle = fullTitle;
          if (fullTitle.includes(' is hiring ')) { const p = fullTitle.split(' is hiring '); company = p[0]; roleTitle = p[1]; }
          else if (fullTitle.includes(' (YC ')) { company = fullTitle.split(' (YC ')[0]; }
          jobs.push({
            externalId: String(storyId),
            companyName: company,
            roleTitle: roleTitle.slice(0, 120),
            location: 'San Francisco, CA',
            isRemote: /remote/i.test(fullTitle),
            workMode: /remote/i.test(fullTitle) ? 'REMOTE' : 'HYBRID',
            employmentType: 'FULL_TIME',
            experienceLevel: /senior|lead/i.test(fullTitle) ? 'SENIOR' : 'MID',
            description: item.text ? item.text.replace(/<[^>]*>?/gm, '').slice(0, 1200) : `YC Startup: ${fullTitle}`,
            requiredSkills: [],
            applyUrl: item.url || `https://news.ycombinator.com/item?id=${storyId}`,
            postedDate: item.time ? new Date(item.time * 1000).toISOString() : undefined,
          });
        } catch { continue; }
      }
      this.lastSuccessAt = new Date().toISOString();
      this.totalDiscovered += jobs.length;
      this.latencies.push(Date.now() - start);
      logger.info(`[HackerNewsConnector] Discovered ${jobs.length} jobs`);
      return jobs;
    } catch (err: any) {
      this.lastError = err.message;
      this.latencies.push(Date.now() - start);
      logger.warn(`[HackerNewsConnector] Failed: ${err.message}`);
      return [];
    }
  }

  async healthCheck(): Promise<ConnectorHealth> {
    const avg = this.latencies.length > 0 ? Math.round(this.latencies.reduce((a, b) => a + b, 0) / this.latencies.length) : 0;
    return { connectorId: this.connectorId, connectorName: this.connectorName, status: this.lastSuccessAt ? 'HEALTHY' : 'DOWN', lastSuccessAt: this.lastSuccessAt, lastErrorMessage: this.lastError, averageLatencyMs: avg, totalJobsDiscovered: this.totalDiscovered };
  }
}
export const hackernewsConnector = new HackerNewsConnector();
