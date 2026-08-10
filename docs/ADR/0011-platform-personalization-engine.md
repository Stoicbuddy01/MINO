# ADR 0011: Platform Personalization Engine as Central Brain

**Status**: ACCEPTED  
**Date**: 2026-07-25  
**Context**: Resume Platform V4  

---

## Context & Problem Statement

Prior to PPE, each domain module (Jobs, Learning, OA, Resume, Interview) queried Candidate data independently, creating duplicate queries and fragmented personalization logic across the platform.

---

## Decision Drivers

1. **Centralized Authority**: Centralize all candidate context construction and personalization rules inside `backend/src/domains/personalization`.
2. **Single Read Model**: Distribute unified `CandidateContext` slices across all frontend views and backend intelligence engines.
3. **High-Performance Caching**: Cache pre-built contexts in-memory/Redis with invalidation on domain events.

---

## Decision Outcome

Created `backend/src/domains/personalization` with `PersonalizationRuleEngine`, `ContextBuilderAggregator`, `PersonalizationCacheService`, REST APIs at `/api/personalization`, and `PersonalizationProvider` React context.
