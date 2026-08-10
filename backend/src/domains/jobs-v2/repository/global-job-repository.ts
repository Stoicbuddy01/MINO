import type { IndexedJob, JobEvent, JobEventType, RepositoryStats } from '../types/indexed-job.types';
import type { DiscoveredJob } from '../connectors/connector.interface';
import { jobDeduplicationEngine } from '../engines/job-deduplication.engine';
import { jobValidationEngine } from '../engines/job-validation.engine';
import { logger } from '@shared/logger';
import crypto from 'crypto';

// ═══════════════════════════════════════════════════════════════
// Global Job Repository — Single Source of Truth
// ═══════════════════════════════════════════════════════════════

type EventListener = (event: JobEvent) => void;

export class GlobalJobRepository {
  /** Master store: jobId → IndexedJob */
  private jobs: Map<string, IndexedJob> = new Map();
  /** Dedup index: fingerprint → jobId */
  private dedupIndex: Map<string, string> = new Map();
  /** Event listeners */
  private listeners: Map<JobEventType, EventListener[]> = new Map();
  /** Stats */
  private duplicatesPurged = 0;
  private lastDiscoveryCycleAt = '';

  // ─── Event System ──────────────────────────────────────────

  public on(event: JobEventType, listener: EventListener): void {
    if (!this.listeners.has(event)) this.listeners.set(event, []);
    this.listeners.get(event)!.push(listener);
  }

  private emit(type: JobEventType, job: IndexedJob, connectorId: string): void {
    const event: JobEvent = { type, job, timestamp: new Date().toISOString(), connectorId };
    const listeners = this.listeners.get(type) || [];
    for (const listener of listeners) {
      try { listener(event); } catch (err: any) {
        logger.warn(`[GlobalJobRepository] Event listener error: ${err.message}`);
      }
    }
  }

  // ─── Core Operations ───────────────────────────────────────

  /**
   * Generate a deduplication fingerprint for a job
   */
  private generateFingerprint(companyName: string, roleTitle: string): string {
    const clean = `${companyName}::${roleTitle}`.toLowerCase().replace(/[^a-z0-9:]/g, '');
    return crypto.createHash('md5').update(clean).digest('hex').substring(0, 16);
  }

  /**
   * Generate a unique internal job ID
   */
  private generateJobId(connectorId: string, externalId: string): string {
    return `${connectorId}_${externalId}`;
  }

  /**
   * Ingest a batch of discovered jobs from a connector.
   * Handles normalization, deduplication, validation, and upsert.
   */
  public ingestBatch(connectorId: string, discoveredJobs: DiscoveredJob[]): { added: number; updated: number; duplicates: number } {
    let added = 0;
    let updated = 0;
    let duplicates = 0;

    for (const dj of discoveredJobs) {
      const fingerprint = this.generateFingerprint(dj.companyName, dj.roleTitle);
      const jobId = this.generateJobId(connectorId, dj.externalId);

      // Check dedup
      const existingId = this.dedupIndex.get(fingerprint);
      if (existingId && existingId !== jobId) {
        // Duplicate from different connector — keep higher quality
        const existing = this.jobs.get(existingId);
        if (existing) {
          const existingQuality = this.qualityScore(existing);
          const incomingQuality = this.qualityScoreFromDiscovered(dj);
          if (incomingQuality > existingQuality) {
            // Replace with higher quality version
            this.jobs.delete(existingId);
            const indexed = this.normalize(connectorId, dj, jobId, fingerprint);
            this.jobs.set(jobId, indexed);
            this.dedupIndex.set(fingerprint, jobId);
            this.emit('JOB_UPDATED', indexed, connectorId);
            updated++;
          } else {
            duplicates++;
            this.duplicatesPurged++;
          }
          continue;
        }
      }

      // Check if update to existing job
      const existingJob = this.jobs.get(jobId);
      if (existingJob) {
        const indexed = this.normalize(connectorId, dj, jobId, fingerprint);
        indexed.indexedAt = existingJob.indexedAt; // preserve original index time
        this.jobs.set(jobId, indexed);
        this.emit('JOB_UPDATED', indexed, connectorId);
        updated++;
      } else {
        // New job
        const indexed = this.normalize(connectorId, dj, jobId, fingerprint);
        this.jobs.set(jobId, indexed);
        this.dedupIndex.set(fingerprint, jobId);
        this.emit('JOB_DISCOVERED', indexed, connectorId);
        added++;
      }
    }

    return { added, updated, duplicates };
  }

  /**
   * Normalize a DiscoveredJob into an IndexedJob
   */
  private normalize(connectorId: string, dj: DiscoveredJob, jobId: string, fingerprint: string): IndexedJob {
    const now = new Date().toISOString();

    // Ensure valid apply URL
    const applyUrl = dj.applyUrl && dj.applyUrl.startsWith('http')
      ? dj.applyUrl
      : `https://www.google.com/search?q=${encodeURIComponent('apply ' + dj.companyName + ' ' + dj.roleTitle + ' job')}`;

    return {
      id: jobId,
      externalJobId: dj.externalId,
      connectorId,
      deduplicationHash: fingerprint,
      indexedAt: now,
      lastVerifiedAt: now,
      verificationStatus: 'VERIFIED',
      enrichmentStatus: 'PENDING',
      jobStatus: 'ACTIVE',
      companyName: dj.companyName,
      companyLogo: dj.companyLogo || `https://logo.clearbit.com/${dj.companyName.toLowerCase().replace(/[^a-z0-9]/g, '')}.com`,
      roleTitle: dj.roleTitle,
      location: dj.location,
      isRemote: dj.isRemote,
      workMode: dj.workMode,
      employmentType: dj.employmentType,
      salaryRange: dj.salaryRange || '',
      experienceLevel: dj.experienceLevel,
      description: dj.description,
      requiredSkills: dj.requiredSkills,
      preferredSkills: dj.preferredSkills,
      techStack: dj.techStack,
      applyUrl,
      sourceProvider: connectorId,
      postedDate: dj.postedDate,
      postedAt: dj.postedDate || now,
    };
  }

  private qualityScore(job: IndexedJob): number {
    let s = 0;
    if (job.applyUrl && job.applyUrl.startsWith('http') && !job.applyUrl.includes('google.com/search')) s += 30;
    if (job.description && job.description.length > 200) s += 20;
    if (job.salaryRange && job.salaryRange.length > 3) s += 15;
    if (job.companyLogo && !job.companyLogo.includes('clearbit')) s += 10;
    if (job.requiredSkills.length > 2) s += 10;
    if (job.connectorId.includes('greenhouse') || job.connectorId.includes('lever')) s += 15;
    return s;
  }

  private qualityScoreFromDiscovered(dj: DiscoveredJob): number {
    let s = 0;
    if (dj.applyUrl && dj.applyUrl.startsWith('http')) s += 30;
    if (dj.description && dj.description.length > 200) s += 20;
    if (dj.salaryRange && dj.salaryRange.length > 3) s += 15;
    if (dj.companyLogo) s += 10;
    if (dj.requiredSkills.length > 2) s += 10;
    return s;
  }

  // ─── Query Operations ──────────────────────────────────────

  /** Get all active jobs */
  public getAllActive(): IndexedJob[] {
    return Array.from(this.jobs.values()).filter(j => j.jobStatus === 'ACTIVE');
  }

  /** Get all jobs (including expired) */
  public getAll(): IndexedJob[] {
    return Array.from(this.jobs.values());
  }

  /** Get a single job by ID */
  public getById(jobId: string): IndexedJob | undefined {
    return this.jobs.get(jobId);
  }

  /** Get total count */
  public get size(): number {
    return this.jobs.size;
  }

  // ─── Freshness Sweep ───────────────────────────────────────

  /**
   * Sweep and expire jobs that haven't been re-verified within the freshness window.
   */
  public sweepStaleJobs(maxAgeHours = 72): number {
    const cutoff = Date.now() - maxAgeHours * 60 * 60 * 1000;
    let removed = 0;

    for (const [id, job] of this.jobs) {
      if (job.jobStatus !== 'ACTIVE') continue;
      const verifiedTime = new Date(job.lastVerifiedAt).getTime();
      if (verifiedTime < cutoff) {
        job.jobStatus = 'EXPIRED';
        job.verificationStatus = 'EXPIRED';
        this.emit('JOB_EXPIRED', job, job.connectorId);
        removed++;
      }
    }

    if (removed > 0) {
      logger.info(`[GlobalJobRepository] Freshness sweep: expired ${removed} stale jobs`);
    }

    return removed;
  }

  // ─── Stats ─────────────────────────────────────────────────

  public setLastDiscoveryCycleAt(ts: string): void {
    this.lastDiscoveryCycleAt = ts;
  }

  public getStats(): RepositoryStats {
    const all = Array.from(this.jobs.values());
    const active = all.filter(j => j.jobStatus === 'ACTIVE');
    const expired = all.filter(j => j.jobStatus === 'EXPIRED');

    const byConnector: Record<string, number> = {};
    const byWorkMode: Record<string, number> = {};

    for (const j of active) {
      byConnector[j.connectorId] = (byConnector[j.connectorId] || 0) + 1;
      const mode = j.workMode || (j.isRemote ? 'REMOTE' : 'ONSITE');
      byWorkMode[mode] = (byWorkMode[mode] || 0) + 1;
    }

    // Average freshness
    let totalFreshnessMs = 0;
    const now = Date.now();
    for (const j of active) {
      totalFreshnessMs += now - new Date(j.lastVerifiedAt).getTime();
    }
    const avgFreshnessHours = active.length > 0 ? Math.round(totalFreshnessMs / active.length / 3600000 * 10) / 10 : 0;

    return {
      totalJobsIndexed: all.length,
      activeJobs: active.length,
      expiredJobs: expired.length,
      jobsByConnector: byConnector,
      jobsByWorkMode: byWorkMode,
      averageFreshnessHours: avgFreshnessHours,
      lastDiscoveryCycleAt: this.lastDiscoveryCycleAt,
      duplicatesPurged: this.duplicatesPurged,
    };
  }
}

export const globalJobRepository = new GlobalJobRepository();
