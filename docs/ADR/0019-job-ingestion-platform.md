# ADR 0019: Job Ingestion Platform as Infrastructure Backbone

**Status**: ACCEPTED  
**Date**: 2026-07-26  
**Context**: Resume Platform V4  

---

## Decision

Created `backend/src/domains/job-ingestion` as an isolated infrastructure domain that acts as the single source of truth for all job postings flowing through Resume Platform V4. Provider adapters (Greenhouse, Lever) are decoupled from business logic via `IJobIngestionProvider`.

## Consequences

- New providers can be registered without modifying existing service logic.
- All job consumer domains (Jobs Experience V2, Auto Apply, AI Career Coach) will eventually consume normalized jobs from this platform.
- Deduplication and AI Enrichment run as pipeline steps after normalization.
