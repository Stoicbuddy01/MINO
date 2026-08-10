import type { JobV2 } from './jobs-v2.types';

// ═══════════════════════════════════════════════════════════════
// Global Job Repository — Indexed Job Entity
// ═══════════════════════════════════════════════════════════════

export type VerificationStatus = 'VERIFIED' | 'STALE' | 'EXPIRED';
export type EnrichmentStatus = 'PENDING' | 'ENRICHED' | 'FAILED';
export type JobStatus = 'ACTIVE' | 'CLOSED' | 'EXPIRED' | 'REMOVED';

export interface IndexedJob extends JobV2 {
  /** Timestamp when this job was first indexed into the repository */
  indexedAt: string;
  /** Timestamp when this job was last verified as still live */
  lastVerifiedAt: string;
  /** Verification freshness status */
  verificationStatus: VerificationStatus;
  /** Which connector discovered this job */
  connectorId: string;
  /** The external ID from the original provider */
  externalJobId: string;
  /** Deduplication fingerprint hash */
  deduplicationHash: string;
  /** AI-assigned canonical role category */
  canonicalRole?: string;
  /** AI-extracted technology stack from description */
  extractedTechStack?: string[];
  /** Enrichment pipeline status */
  enrichmentStatus: EnrichmentStatus;
  /** Current job lifecycle status */
  jobStatus: JobStatus;
}

// ═══════════════════════════════════════════════════════════════
// Search Index Types
// ═══════════════════════════════════════════════════════════════

export interface SearchQuery {
  query?: string;
  company?: string;
  skills?: string[];
  location?: string;
  workMode?: 'REMOTE' | 'HYBRID' | 'ONSITE';
  isRemote?: boolean;
  employmentType?: string;
  experienceLevel?: string;
  datePosted?: 'TODAY' | 'LAST_3_DAYS' | 'LAST_7_DAYS' | 'LAST_30_DAYS';
  minSalary?: number;
  maxSalary?: number;
  sortBy?: 'match' | 'date' | 'salary' | 'company';
  page?: number;
  limit?: number;
}

export interface SearchResult {
  jobs: IndexedJob[];
  total: number;
  page: number;
  limit: number;
  searchLatencyMs: number;
  expandedTerms?: string[];
}

// ═══════════════════════════════════════════════════════════════
// Repository Event Types
// ═══════════════════════════════════════════════════════════════

export type JobEventType = 'JOB_DISCOVERED' | 'JOB_UPDATED' | 'JOB_EXPIRED' | 'JOB_REMOVED';

export interface JobEvent {
  type: JobEventType;
  job: IndexedJob;
  timestamp: string;
  connectorId: string;
}

// ═══════════════════════════════════════════════════════════════
// Repository Stats
// ═══════════════════════════════════════════════════════════════

export interface RepositoryStats {
  totalJobsIndexed: number;
  activeJobs: number;
  expiredJobs: number;
  jobsByConnector: Record<string, number>;
  jobsByWorkMode: Record<string, number>;
  averageFreshnessHours: number;
  lastDiscoveryCycleAt: string;
  duplicatesPurged: number;
}

// ═══════════════════════════════════════════════════════════════
// Home Feed Section Types
// ═══════════════════════════════════════════════════════════════

export interface FeedSection {
  title: string;
  type: 'RECOMMENDED' | 'RECENT' | 'TRENDING' | 'REMOTE' | 'TOP_COMPANIES';
  jobs: IndexedJob[];
  total: number;
}

export interface HomeFeed {
  sections: FeedSection[];
  totalJobsInIndex: number;
  lastRefreshedAt: string;
}
