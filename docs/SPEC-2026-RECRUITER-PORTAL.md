# SPEC-2026-RECRUITER-PORTAL: Recruiter Portal Specification
**Version**: 1.0.0  
**Status**: APPROVED / CONSTITUTIONAL  
**Author**: Principal Software Architect  

---

## 1. Executive Summary

The **Recruiter Portal (RP V1)** is the employer-facing side of **Resume Platform V4 (AI Career Operating System)**. Located in `backend/src/domains/recruiter-portal`, it enables organizations, recruiters, and hiring managers to publish job postings, review applicant pipelines, execute candidate stage transitions, and leverage an **AI Recruiter Assistant** for candidate match scoring and resume summarization.

---

## 2. Core Architectural Capabilities

1. **Multi-Tenant Organization Model**: `OrganizationAggregate` and `RecruiterJobPost` aggregates with RBAC (`ADMIN`, `RECRUITER`, `HIRING_MANAGER`, `INTERVIEWER`).
2. **Interactive Candidate Pipeline Kanban**: Stage tracking (`APPLIED` ➔ `SHORTLISTED` ➔ `OA_ASSIGNED` ➔ `INTERVIEW_SCHEDULED` ➔ `OFFER_RELEASED` ➔ `HIRED`) synchronized directly with the **Application Lifecycle Engine (ALE)**.
3. **AI Recruiter Assistant**: Resume summarization, candidate ranking, and AI hiring recommendations powered by `aiGateway`.

---

## 3. REST APIs (`/api/recruiter-portal`)

- `GET /api/recruiter-portal/jobs`: List organization job postings.
- `POST /api/recruiter-portal/jobs`: Create and publish new job posting.
- `GET /api/recruiter-portal/pipeline/:jobId`: Fetch candidate pipeline Kanban stages.
- `POST /api/recruiter-portal/pipeline/:appId/stage`: Update candidate pipeline stage in ALE.
- `GET /api/recruiter-portal/candidates/:id/ai-summary`: Generate AI candidate match summary and fit report.
