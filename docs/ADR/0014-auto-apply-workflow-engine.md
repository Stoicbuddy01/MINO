# ADR 0014: Auto Apply Workflow Engine as Orchestration Layer

**Status**: ACCEPTED  
**Date**: 2026-07-25  
**Context**: Resume Platform V4  

---

## Context & Problem Statement

Application automation required an orchestration framework that could evaluate jobs against candidate preferences without introducing redundant business logic or bypassing the Application Lifecycle Engine.

---

## Decision Drivers

1. **Orchestration Layer Only**: Delegate candidate context retrieval to PPE and application tracking to ALE.
2. **Pluggable Connectors**: Abstract ATS submission mechanisms into `IApplicationSubmissionProvider`.
3. **Approval Safety**: Support `MANUAL`, `SEMI_AUTOMATIC`, and `FULLY_AUTOMATIC` approval workflows.

---

## Decision Outcome

Created `backend/src/domains/auto-apply` with `AutoApplyService`, `GenericAtsSubmissionProvider`, REST APIs at `/api/auto-apply`, and `AutoApplyDashboardPage` / `ApprovalQueueCard` frontend views.
