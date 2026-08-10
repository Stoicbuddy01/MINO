# SPEC-2026-JOBS-EXPERIENCE-V2: Jobs Experience Specification (V2)
**Version**: 2.0.0  
**Status**: APPROVED / CONSTITUTIONAL  
**Author**: Principal Software Architect  

---

## 1. Executive Summary

The **Jobs Experience V2** is the user-facing job discovery, skill evaluation, and application execution hub for **Resume Platform V4 (AI Career Operating System)**. Located in `backend/src/domains/jobs-v2`, it consumes unified candidate context from the **Platform Personalization Engine (PPE)** and integrates directly with the **Application Lifecycle Engine (ALE)** for job application management.

---

## 2. Core Architectural Capabilities

1. **PPE Context-Driven Feed**: Serves personalized job recommendations filtered by candidate target role, dream companies, and salary expectations.
2. **Real-Time Gap Analysis Engine**: Evaluates candidate skills against job requirements, calculating match percentage, missing skills, and estimated preparation time.
3. **ALE Application Integration**:
   - Clicking **Save Job** creates an application in ALE (`SAVED`).
   - Clicking **Apply Job** creates & transitions application in ALE (`APPLIED`).

---

## 3. REST APIs (`/api/jobs-v2`)

- `GET /api/jobs-v2/feed`: Personalized job feed matched to PPE context.
- `GET /api/jobs-v2/:id`: Job details with embedded Gap Analysis.
- `POST /api/jobs-v2/:id/save`: Register job as `SAVED` in ALE.
- `POST /api/jobs-v2/:id/apply`: Register job as `APPLIED` in ALE.
