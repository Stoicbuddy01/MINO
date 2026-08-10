# ADR 0013: Jobs Experience V2 with PPE and ALE Integrations

**Status**: ACCEPTED  
**Date**: 2026-07-25  
**Context**: Resume Platform V4  

---

## Context & Problem Statement

Job recommendations and application submissions were fragmented across independent widgets without real-time skill gap analysis or application lifecycle tracking.

---

## Decision Drivers

1. **PPE Personalization Integration**: Filter job feeds based on unified `CandidateContext` from the Platform Personalization Engine.
2. **Real-Time Gap Analysis**: Compute skill match ratios, missing competencies, and ATS match score predictions for every job opening.
3. **ALE Application Enforcement**: Ensure all job save and apply actions register state transitions in the Application Lifecycle Engine.

---

## Decision Outcome

Created `backend/src/domains/jobs-v2` with `GapAnalysisEngine`, `JobsV2Service`, REST APIs at `/api/jobs-v2`, and `JobsHomePage` / `JobDetailPage` frontend views.
