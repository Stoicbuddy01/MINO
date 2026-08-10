# SPEC-2026-AUTO-APPLY-WORKFLOW-ENGINE: Auto Apply Workflow Engine Specification
**Version**: 1.0.0  
**Status**: APPROVED / CONSTITUTIONAL  
**Author**: Principal Software Architect  

---

## 1. Executive Summary

The **Auto Apply Workflow Engine (AAWE)** is the automation and orchestration layer of **Resume Platform V4 (AI Career Operating System)**. Located in `backend/src/domains/auto-apply`, it consumes candidate preferences from the **Platform Personalization Engine (PPE)**, evaluates job eligibility, manages approval queues (`MANUAL`, `SEMI_AUTOMATIC`, `FULLY_AUTOMATIC`), submits applications through pluggable submission providers, and registers every state transition in the **Application Lifecycle Engine (ALE)**.

---

## 2. Core Architectural Capabilities

1. **Pure Orchestration Architecture**: Does not duplicate PPE, Jobs, ATS, or ALE logic.
2. **Approval Modes**:
   - `MANUAL`: Candidate approves every application.
   - `SEMI_AUTOMATIC`: Auto-applies high-confidence matches (Match % ≥ 80%), queuing the rest.
   - `FULLY_AUTOMATIC`: Direct submission for all eligible job postings.
3. **Pluggable Submission Providers**: Abstracted `IApplicationSubmissionProvider` connector (`GenericAtsSubmissionProvider`).
4. **Mandatory ALE Registration**: Every auto-submitted application creates and records state transitions in ALE (`APPLIED`).

---

## 3. REST APIs (`/api/auto-apply`)

- `POST /api/auto-apply/run`: Execute Auto-Apply evaluation pipeline.
- `GET /api/auto-apply/approval-queue`: List pending applications in Candidate Approval Center.
- `POST /api/auto-apply/approve/:id`: Candidate approves queued application for immediate submission.
- `GET /api/auto-apply/stats`: Fetch Auto-Apply daily submission statistics.
