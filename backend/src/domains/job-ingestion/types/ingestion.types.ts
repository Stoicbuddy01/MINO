export interface RawJobPayload {
  externalId: string;
  provider: string;
  rawJson: any;
  fetchedAt: string;
}

export interface NormalizedJob {
  id: string;
  externalId: string;
  provider: string;
  companyName: string;
  roleTitle: string;
  department: string;
  location: string;
  isRemote: boolean;
  employmentType: 'FULL_TIME' | 'PART_TIME' | 'CONTRACT' | 'INTERNSHIP';
  salaryRange: string;
  description: string;
  requiredSkills: string[];
  preferredSkills: string[];
  techStack: string[];
  experienceLevel: 'ENTRY' | 'MID' | 'SENIOR' | 'LEAD';
  applyUrl: string;
  postedDate: string;
  enrichmentStatus: 'PENDING' | 'ENRICHED' | 'FAILED';
  deduplicationHash: string;
}

export interface IngestionProviderStatus {
  providerId: string;
  providerName: string;
  status: 'HEALTHY' | 'SYNCING' | 'DEGRADED';
  lastSyncAt: string;
  nextSyncAt: string;
  totalJobsImported: number;
}

export interface IngestionStats {
  totalJobsIngested: number;
  duplicatesPurged: number;
  enrichedJobsCount: number;
  activeProvidersCount: number;
}

export interface IngestionLogEntry {
  id: string;
  providerId: string;
  timestamp: string;
  jobsFetched: number;
  jobsIngested: number;
  duplicatesFound: number;
  status: 'SUCCESS' | 'WARNING' | 'FAILED';
  details?: string;
}
