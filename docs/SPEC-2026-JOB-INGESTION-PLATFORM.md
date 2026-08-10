# SPEC-2026-JOB-INGESTION-PLATFORM-V1
**Version**: 1.0.0  
**Status**: APPROVED / CONSTITUTIONAL  

---

## 1. Executive Summary

The **Job Ingestion Platform (JIP V1)** is the infrastructure backbone and single source of truth for all job postings flowing through **Resume Platform V4 (AI Career Operating System)**. It continuously discovers, imports, normalizes, deduplicates, enriches, and distributes job postings from multiple ATS providers (Greenhouse, Lever, Ashby, RSS Feeds) to all consumer domains.

---

## 2. REST APIs (`/api/job-ingestion`)

- `GET /api/job-ingestion/providers`: List connected providers and their health status.
- `POST /api/job-ingestion/providers/:id/sync`: Trigger manual sync for a provider.
- `GET /api/job-ingestion/stats`: Ingestion metrics (jobs ingested, duplicates purged, enriched count).
- `GET /api/job-ingestion/logs`: Sync execution history.

---

## 3. Provider Adapter Architecture

Each provider must implement `IJobIngestionProvider`:
- `providerName`, `providerId`
- `healthCheck()`: Verify connectivity
- `fetchJobs()`: Return `RawJobPayload[]` from provider API
- `normalize(raw)`: Map to `NormalizedJob` schema

Active Adapters: `GreenhouseAdapter`, `LeverAdapter`

---

## 4. Normalized Job Schema

`NormalizedJob` includes: `id`, `externalId`, `provider`, `companyName`, `roleTitle`, `department`, `location`, `isRemote`, `employmentType`, `salaryRange`, `description`, `requiredSkills`, `preferredSkills`, `techStack`, `experienceLevel`, `applyUrl`, `postedDate`, `enrichmentStatus`, `deduplicationHash`

---

## 5. Deduplication Engine

Fingerprint hash = `companyName_roleTitle_location` (lowercased, alphanumeric). Duplicate hashes are purged and logged.

---

## 6. AI Enrichment Engine

Uses `aiGateway.generateText()` to extract required skills, tech stack, and seniority level from job descriptions. Sets `enrichmentStatus: 'ENRICHED'`.
