# ADR 0018: Platform Administration and Operations as Internal Governance OS

**Status**: ACCEPTED  
**Date**: 2026-07-25  
**Context**: Resume Platform V4  

---

## Context & Problem Statement

Platform administrators required an isolated internal operating system to govern platform operations, toggle feature flags, monitor AI Gateway provider health, and inspect system telemetry without altering business domain logic.

---

## Decision Drivers

1. **Zero Business Logic Duplication**: Separate operational governance from candidate and recruiter domain services.
2. **Dynamic Feature Control**: Enforce real-time kill switches via `FeatureFlagEngine`.
3. **AI Gateway Telemetry**: Expose real-time token counts, latency, and provider health metrics.

---

## Decision Outcome

Created `backend/src/domains/admin` with `FeatureFlagEngine`, `AdminService`, REST APIs at `/api/admin`, and `AdminDashboardPage` / `FeatureFlagsPage` / `AIOperationsPage` frontend views.
