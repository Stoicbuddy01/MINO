# ADR 0016: OA Assessment Platform as Interactive Execution Layer

**Status**: ACCEPTED  
**Date**: 2026-07-25  
**Context**: Resume Platform V4  

---

## Context & Problem Statement

Candidates needed an interactive execution platform to take realistic company online assessments recommended by the OA Intelligence Engine.

---

## Decision Drivers

1. **Execution Layer Responsibility**: Execute timed assessments and evaluate code/MCQ submissions without duplicating recommendation logic.
2. **ALE Milestone Sync**: Update application state to `OA_COMPLETED` upon assessment submission.
3. **Learning Loop Integration**: Push weak topics into the Learning Engine for targeted practice.

---

## Decision Outcome

Created `backend/src/domains/oa-platform` with `OAEvaluationEngine`, `OAPlatformService`, REST APIs at `/api/oa-platform`, and `OACatalogPage` / `OAPlayerPage` / `OAResultPage` frontend views.
