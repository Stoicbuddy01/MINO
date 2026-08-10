import type { IndexedJob } from '../types/indexed-job.types';

// ═══════════════════════════════════════════════════════════════
// Connector Framework — Plugin Interface
// ═══════════════════════════════════════════════════════════════

/**
 * Raw job discovered by a connector before normalization.
 * Each connector maps its provider's response format into this shape.
 */
export interface DiscoveredJob {
  externalId: string;
  companyName: string;
  companyLogo?: string;
  roleTitle: string;
  location: string;
  isRemote: boolean;
  workMode?: 'REMOTE' | 'HYBRID' | 'ONSITE';
  employmentType?: string;
  salaryRange?: string;
  experienceLevel?: string;
  description: string;
  requiredSkills: string[];
  preferredSkills?: string[];
  techStack?: string[];
  applyUrl: string;
  postedDate?: string;
}

/**
 * Connector health status returned by healthCheck()
 */
export interface ConnectorHealth {
  connectorId: string;
  connectorName: string;
  status: 'HEALTHY' | 'DEGRADED' | 'DOWN';
  lastSuccessAt?: string;
  lastErrorMessage?: string;
  averageLatencyMs: number;
  totalJobsDiscovered: number;
}

/**
 * Every job source connector implements this interface.
 * Adding a new provider = implementing one class + registering it.
 * Connector failures are always isolated — they never stop the platform.
 */
export interface IJobConnector {
  /** Unique identifier for this connector */
  connectorId: string;
  /** Human-readable name */
  connectorName: string;

  /**
   * Discover all available jobs from this provider.
   * Called by the background scheduler during each discovery cycle.
   */
  discoverJobs(): Promise<DiscoveredJob[]>;

  /**
   * Discover only jobs updated since a given timestamp.
   * Optional — falls back to full discoverJobs() if not implemented.
   */
  discoverUpdates?(since: Date): Promise<DiscoveredJob[]>;

  /**
   * Validate that a previously discovered job is still live.
   * Optional — used during freshness sweeps.
   */
  validateJob?(job: DiscoveredJob): Promise<boolean>;

  /**
   * Return the health status of this connector.
   */
  healthCheck(): Promise<ConnectorHealth>;
}
