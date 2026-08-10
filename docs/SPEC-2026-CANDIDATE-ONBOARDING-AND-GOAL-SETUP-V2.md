# SPEC-2026-CANDIDATE-ONBOARDING-AND-GOAL-SETUP-V2: Candidate Onboarding & Goal Setup Specification (V2 Upgrade)
**Version**: 2.0.0  
**Status**: APPROVED / CONSTITUTIONAL  
**Author**: Principal Software Architect  

---

## 1. Executive Summary

The **Candidate Onboarding & Goal Setup Engine (V2)** is the **PRIMARY ENTRY POINT** of Resume Platform V4 (AI Career Operating System). It enforces mandatory candidate onboarding (`OnboardingGate.tsx`), collecting candidate persona, resume strategy, target goals, prioritized dream companies, location preferences, timeline horizons, multi-tier salary expectations, and auto-apply preferences.

Upon completion, it executes the **11-Step Platform Initialization Engine** server-side pipeline.

---

## 2. V2 Core Architectural Capabilities

1. **Candidate Persona**: `STUDENT`, `FRESHER`, `EXPERIENCED_PROFESSIONAL`, `CAREER_SWITCHER`, `RETURNING_PROFESSIONAL`.
2. **Resume Strategy**: Extensible strategy (`UPLOAD_RESUME`, `BUILD_FROM_SCRATCH`, `USE_EXISTING`, `IMPORT_LINKEDIN`, `IMPORT_GITHUB`).
3. **11-Step Platform Initialization Engine**:
   `Finish` -> `Resume Analysis` -> `PKG Generation` -> `PIE Baseline` -> `Learning Plan` -> `Role Readiness` -> `Company Readiness` -> `Jobs Recommendation` -> `OA Blueprint` -> `Interview Roadmap` -> `Memory Snapshot` -> `AI Welcome Summary`.
4. **Goal Versioning & Settings**: Updating goals creates immutable `CareerGoalVersion` history entries logged to Candidate Memory and triggers a PIE recalculation.
5. **First-Time User Experience (FTUE)**: Welcome tour modal (`WelcomeTourModal.tsx`) with Skip & Replay support.

---

## 3. REST APIs (`/api/onboarding`)

- `GET /api/onboarding/status`: Fetch candidate onboarding status and persona.
- `POST /api/onboarding/step`: Save wizard step progress data.
- `POST /api/onboarding/finish`: Execute 11-step platform initialization engine.
- `PUT /api/onboarding/settings/goals`: Update career goals & create `CareerGoalVersion` entry.
