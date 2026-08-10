import { connectorRegistry } from '../connectors/connector-registry';
import { globalJobRepository } from '../repository/global-job-repository';
import { searchIndex } from '../repository/search-index';
import { backgroundDiscoveryWorker } from './background-discovery.worker';
import type { ConnectorHealth } from '../connectors/connector.interface';

// ═══════════════════════════════════════════════════════════════
// Jobs Observability Service — Repository-Level Metrics
// ═══════════════════════════════════════════════════════════════

interface CycleRecord {
  timestamp: string;
  durationMs: number;
  added: number;
  updated: number;
  duplicates: number;
  expired: number;
  totalActive: number;
}

export class JobsObservabilityService {
  private cycleHistory: CycleRecord[] = [];

  public recordDiscoveryCycle(durationMs: number, added: number, updated: number, duplicates: number, expired: number, totalActive: number): void {
    this.cycleHistory.unshift({
      timestamp: new Date().toISOString(),
      durationMs,
      added,
      updated,
      duplicates,
      expired,
      totalActive,
    });
    if (this.cycleHistory.length > 50) this.cycleHistory.pop();
  }

  // Legacy compatibility shim
  public recordSearch(_durationMs: number, _jobsCount: number, _duplicatesCount: number, _expiredCount = 0): void {
    // No-op — search metrics now come from search index
  }

  public async getMetrics() {
    const repoStats = globalJobRepository.getStats();
    const indexStats = searchIndex.getStats();
    const connectorHealth = await connectorRegistry.healthCheckAll();

    const lastCycle = this.cycleHistory[0];
    const avgCycleDuration = this.cycleHistory.length > 0
      ? Math.round(this.cycleHistory.reduce((a, c) => a + c.durationMs, 0) / this.cycleHistory.length)
      : 0;

    const healthyConnectors = connectorHealth.filter(c => c.status === 'HEALTHY').length;
    const totalConnectors = connectorHealth.length;
    const overallHealth = healthyConnectors === totalConnectors ? 'HEALTHY'
      : healthyConnectors > totalConnectors / 2 ? 'DEGRADED' : 'CRITICAL';

    return {
      // Repository
      totalJobsIndexed: repoStats.totalJobsIndexed,
      activeJobs: repoStats.activeJobs,
      expiredJobs: repoStats.expiredJobs,
      duplicatesPurged: repoStats.duplicatesPurged,
      averageFreshnessHours: repoStats.averageFreshnessHours,
      jobsByConnector: repoStats.jobsByConnector,
      jobsByWorkMode: repoStats.jobsByWorkMode,

      // Search Index
      searchIndexSize: indexStats.totalIndexed,
      searchTokenCount: indexStats.uniqueTokens,
      autocompleteTerms: indexStats.autocompleteTerms,
      lastIndexRebuiltAt: indexStats.lastRebuiltAt,

      // Discovery Scheduler
      discoveryCyclesCompleted: this.cycleHistory.length,
      averageCycleDurationMs: avgCycleDuration,
      lastCycleAt: lastCycle?.timestamp,
      lastCycleDurationMs: lastCycle?.durationMs,
      lastCycleAdded: lastCycle?.added,
      lastCycleUpdated: lastCycle?.updated,
      schedulerActive: backgroundDiscoveryWorker.isActive(),

      // Connector Health
      connectorCount: totalConnectors,
      connectorHealthy: healthyConnectors,
      overallConnectorHealth: overallHealth,
      connectorMetrics: connectorHealth,

      timestamp: new Date().toISOString(),
    };
  }
}

export const jobsObservabilityService = new JobsObservabilityService();
