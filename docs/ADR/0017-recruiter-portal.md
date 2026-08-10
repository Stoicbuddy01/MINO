# ADR 0017: Recruiter Portal as Multi-Tenant Employer Layer

**Status**: ACCEPTED  
**Date**: 2026-07-25  
**Context**: Resume Platform V4  

---

## Context & Problem Statement

Employers required an organization-isolated portal to publish job postings, track applicant pipelines, and trigger AI match evaluations.

---

## Decision Drivers

1. **Multi-Tenant Isolation**: Enforce organization and role-based permissions (`ADMIN`, `RECRUITER`, `HIRING_MANAGER`).
2. **ALE Integration**: Synchronize recruiter pipeline stage transitions directly with candidate Application Lifecycle Engine entries.
3. **AI Match Scoring**: Consume CandidateContext from PPE to score applicant fit without modifying candidate state.

---

## Decision Outcome

Created `backend/src/domains/recruiter-portal` with `RecruiterPortalService`, REST APIs at `/api/recruiter-portal`, and `RecruiterDashboardPage` / `RecruiterPipelinePage` / `CreateJobPage` frontend views.
