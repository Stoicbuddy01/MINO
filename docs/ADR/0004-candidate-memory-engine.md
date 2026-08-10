# ADR 0004: Candidate Memory Engine (Long-Term Historical Memory)

**Status**: ACCEPTED  
**Date**: 2026-07-25  
**Context**: Resume Platform V2  

---

## Context & Problem Statement

Resume Platform V2 features multiple intelligence domains (Resume, ATS, Career Gap, DSA, Interview, OA Assessment, and PIE). While PIE stores the active candidate state, the platform needed a long-term historical memory engine to answer questions like:
- How has candidate readiness grown over the last 30/90/365 days?
- Which specific learning action produced readiness improvement?
- What was the exact state of the candidate before an assessment vs after?

---

## Decision Drivers

1. **Immutability & Auditability**: Historical state must be frozen and append-only.
2. **Zero Mutation Coupling**: Memory Engine must only observe events and never mutate state in other domains.
3. **Delta Analytics**: Ability to generate difference metrics ($\Delta Readiness$) between any two snapshots.

---

## Decision Outcome

Created `backend/src/domains/memory` (Candidate Memory Engine) with `TimelineEngine`, `SnapshotEngine`, `DifferenceEngine`, and `MilestoneEngine`.

### Positive Impacts:
* Complete auditability of candidate progress timeline.
* Instant visual growth trends for frontend dashboards.
* Enables personalized historical recommendations in future Career Coach features.
