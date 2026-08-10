import { connectorRegistry } from '../connectors/connector-registry';
import { globalJobRepository } from '../repository/global-job-repository';
import { searchIndex } from '../repository/search-index';
import { aiEnrichmentPipeline } from './ai-enrichment.pipeline';
import { jobsObservabilityService } from './jobs-observability.service';
import { logger } from '@shared/logger';

// ═══════════════════════════════════════════════════════════════
// Background Discovery Scheduler — Production Implementation
// ═══════════════════════════════════════════════════════════════

export class BackgroundDiscoveryWorker {
  private intervalTimer: NodeJS.Timeout | null = null;
  private isRunning = false;
  private cycleCount = 0;
  private discoveryIntervalMs = 15 * 60 * 1000; // 15 minutes default

  /**
   * Start continuous background discovery
   */
  public start(intervalMs = this.discoveryIntervalMs): void {
    if (this.intervalTimer) return;
    this.discoveryIntervalMs = intervalMs;
    logger.info(`[BackgroundDiscoveryWorker] Starting production scheduler (interval: ${Math.round(intervalMs / 1000)}s, connectors: ${connectorRegistry.size})`);

    // Run initial discovery cycle immediately
    this.runCycle().catch(err => logger.error(`[BackgroundDiscoveryWorker] Initial cycle error: ${err.message}`));

    // Schedule recurring cycles
    this.intervalTimer = setInterval(() => {
      this.runCycle().catch(err => logger.error(`[BackgroundDiscoveryWorker] Cycle error: ${err.message}`));
    }, this.discoveryIntervalMs);
  }

  /**
   * Stop background worker
   */
  public stop(): void {
    if (this.intervalTimer) {
      clearInterval(this.intervalTimer);
      this.intervalTimer = null;
      logger.info(`[BackgroundDiscoveryWorker] Stopped scheduler after ${this.cycleCount} cycles`);
    }
  }

  /**
   * Execute one full discovery cycle.
   * Each connector runs independently — failures are isolated.
   */
  public async runCycle(): Promise<{ totalAdded: number; totalUpdated: number; totalDuplicates: number; staleRemoved: number }> {
    if (this.isRunning) {
      logger.warn(`[BackgroundDiscoveryWorker] Skipping cycle — previous cycle still running`);
      return { totalAdded: 0, totalUpdated: 0, totalDuplicates: 0, staleRemoved: 0 };
    }

    this.isRunning = true;
    this.cycleCount++;
    const cycleStart = Date.now();
    logger.info(`[BackgroundDiscoveryWorker] ═══ Discovery Cycle #${this.cycleCount} START ═══`);

    let totalAdded = 0;
    let totalUpdated = 0;
    let totalDuplicates = 0;
    const connectors = connectorRegistry.getAll();

    // Run each connector independently with isolated error handling
    const connectorPromises = connectors.map(async (connector) => {
      const cStart = Date.now();
      try {
        const discoveredJobs = await connector.discoverJobs();
        const latency = Date.now() - cStart;

        if (discoveredJobs.length === 0) {
          logger.info(`[BackgroundDiscoveryWorker] ${connector.connectorName}: 0 jobs (${latency}ms)`);
          return { added: 0, updated: 0, duplicates: 0, connectorId: connector.connectorId, latency, success: true };
        }

        // Ingest into Global Job Repository (handles normalization + dedup)
        const result = globalJobRepository.ingestBatch(connector.connectorId, discoveredJobs);

        logger.info(`[BackgroundDiscoveryWorker] ${connector.connectorName}: +${result.added} new, ~${result.updated} updated, =${result.duplicates} dupes (${latency}ms)`);

        return { ...result, connectorId: connector.connectorId, latency, success: true };
      } catch (err: any) {
        const latency = Date.now() - cStart;
        logger.warn(`[BackgroundDiscoveryWorker] ${connector.connectorName} FAILED (${latency}ms): ${err.message}`);
        return { added: 0, updated: 0, duplicates: 0, connectorId: connector.connectorId, latency, success: false };
      }
    });

    const results = await Promise.allSettled(connectorPromises);

    for (const result of results) {
      if (result.status === 'fulfilled') {
        totalAdded += result.value.added;
        totalUpdated += result.value.updated;
        totalDuplicates += result.value.duplicates;
      }
    }

    // AI Enrichment: enrich newly indexed jobs that are still PENDING
    const pendingJobs = globalJobRepository.getAllActive().filter(j => j.enrichmentStatus === 'PENDING');
    if (pendingJobs.length > 0) {
      const enriched = aiEnrichmentPipeline.enrichBatch(pendingJobs);
      for (const ej of enriched) {
        globalJobRepository.ingestBatch(ej.connectorId, [{
          externalId: ej.externalJobId,
          companyName: ej.companyName,
          companyLogo: ej.companyLogo,
          roleTitle: ej.roleTitle,
          location: ej.location,
          isRemote: ej.isRemote || false,
          workMode: ej.workMode,
          employmentType: ej.employmentType,
          salaryRange: ej.salaryRange,
          experienceLevel: ej.experienceLevel,
          description: ej.description,
          requiredSkills: ej.requiredSkills,
          preferredSkills: ej.preferredSkills,
          techStack: ej.extractedTechStack || ej.techStack,
          applyUrl: ej.applyUrl || '',
          postedDate: ej.postedDate,
        }]);
      }
      logger.info(`[BackgroundDiscoveryWorker] AI enriched ${enriched.length} jobs`);
    }

    // Freshness sweep: expire stale jobs
    const staleRemoved = globalJobRepository.sweepStaleJobs(72); // 72 hours

    // Rebuild search index from current repository state
    const allActiveJobs = globalJobRepository.getAllActive();
    searchIndex.rebuild(allActiveJobs);

    globalJobRepository.setLastDiscoveryCycleAt(new Date().toISOString());

    const cycleDuration = Date.now() - cycleStart;
    logger.info(`[BackgroundDiscoveryWorker] ═══ Cycle #${this.cycleCount} COMPLETE ═══ ${cycleDuration}ms | +${totalAdded} added | ~${totalUpdated} updated | ${totalDuplicates} dupes | ${staleRemoved} expired | ${allActiveJobs.length} total active`);

    // Record observability
    jobsObservabilityService.recordDiscoveryCycle(cycleDuration, totalAdded, totalUpdated, totalDuplicates, staleRemoved, allActiveJobs.length);

    this.isRunning = false;

    return { totalAdded, totalUpdated, totalDuplicates, staleRemoved };
  }

  /** Get current cycle count */
  public getCycleCount(): number {
    return this.cycleCount;
  }

  /** Check if worker is currently running a cycle */
  public isActive(): boolean {
    return this.isRunning;
  }
}

export const backgroundDiscoveryWorker = new BackgroundDiscoveryWorker();
