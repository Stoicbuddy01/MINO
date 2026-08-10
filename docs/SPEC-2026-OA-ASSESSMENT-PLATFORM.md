# SPEC-2026-OA-ASSESSMENT-PLATFORM: OA Assessment Platform Specification
**Version**: 2.0.0  
**Status**: APPROVED / CONSTITUTIONAL  
**Author**: Principal Software Architect  

---

## 1. Executive Summary

The **OA Assessment Platform V2 (OAAP V2)** is the interactive execution layer of **Resume Platform V4 (AI Career Operating System)**. Located in `backend/src/domains/oa-platform`, it enables candidates to take realistic, timed online assessments for companies like Google, Amazon, Microsoft, and TCS. It handles automated evaluation, calculates topic-wise scores, transitions Application Lifecycle Engine (ALE) milestones to `OA_COMPLETED`, and emits practice recommendations to the Learning Engine.

---

## 2. Core Architectural Capabilities

1. **Execution Layer for OA Intelligence Engine**: Consumes recommended blueprints without replacing intelligence logic.
2. **Multi-Format Assessment Support**:
   - `CODING`: Code editor with test case execution and multi-language support (JS, Python, C++, Java).
   - `MCQ & APTITUDE`: Single choice, multiple choice, and logical reasoning questions.
   - `SQL & DEBUGGING`: Query execution tests and code debugging challenges.
3. **Automated Evaluation Engine**: Calculates score percentage, topic-wise strengths/weaknesses, and readiness boost.
4. **Mandatory ALE Sync**: Transitions target application state to `OA_COMPLETED` upon evaluation.

---

## 3. REST APIs (`/api/oa-platform`)

- `GET /api/oa-platform/catalog`: List available company & practice assessment blueprints.
- `POST /api/oa-platform/session/start`: Initialize timed assessment session.
- `POST /api/oa-platform/session/:id/submit`: Submit assessment for automated evaluation.
- `GET /api/oa-platform/results/:id`: Fetch performance report and skill breakdown.
