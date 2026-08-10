import type { RawJobPayload, NormalizedJob } from '../types/ingestion.types';

export interface IJobIngestionProvider {
  providerId: string;
  providerName: string;
  healthCheck(): Promise<boolean>;
  fetchJobs(): Promise<RawJobPayload[]>;
  normalize(raw: RawJobPayload): NormalizedJob;
}
