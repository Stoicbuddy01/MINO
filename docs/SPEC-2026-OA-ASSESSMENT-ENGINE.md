# SPEC-2026-OA-ASSESSMENT-ENGINE: OA Assessment Engine Specification
**Version**: 1.0.0  
**Status**: APPROVED  
**Author**: Principal Software Architect  

---

## 1. Executive Summary

The **OA Assessment Engine** is the execution engine of the Online Assessment (OA) Domain in Resume Platform V2. It is responsible for building, executing, scoring, and evaluating every Online Assessment (Practice Tests, Company Mocks, Role Mocks, Topic Practice, Timed Assessments) in a reusable, provider-based, and company-agnostic manner.

---

## 2. Architecture & Provider Abstraction

```
┌───────────────────────────────────────────────────────────┐
│                    OA ASSESSMENT ENGINE                   │
├───────────────────────────────────────────────────────────┤
│ 1. AssessmentBuilder (Instantiates Blueprint)             │
│ 2. QuestionProvider Interface (Pluggable Question Sourcing)│
│ 3. AssessmentStateMachine (8 Explicit Transition States) │
│ 4. AssessmentScoringEngine (Negative Marking & Weights)   │
│ 5. AssessmentEvaluationEngine (Weak/Strong Topics & PIE) │
└─────────────────────────────┬─────────────────────────────┘
                              │
                              ▼
                      PieEventBus Emitter
           (OAAttemptCompleted, OAWeakAreasUpdated)
```

---

## 3. Assessment State Machine Invariants

```
CREATED ──► READY ──► ACTIVE ──► PAUSED ──► RESUMED ──► SUBMITTED ──► EVALUATED ──► ARCHIVED
```

No invalid state transitions are permitted by the `AssessmentStateMachine`.

---

## 4. API Endpoints (`/api/oa/assessments`)

- `GET /api/oa/assessments`: List candidate's assessment sessions.
- `GET /api/oa/assessments/:id`: Fetch assessment session details.
- `POST /api/oa/assessments`: Build a new assessment session (`PRACTICE`, `COMPANY_MOCK`, etc.).
- `POST /api/oa/assessments/:id/start`: Start test session (`READY -> ACTIVE`).
- `POST /api/oa/assessments/:id/pause`: Pause active session (`ACTIVE -> PAUSED`).
- `POST /api/oa/assessments/:id/resume`: Resume paused session (`PAUSED -> RESUMED`).
- `POST /api/oa/assessments/:id/answer`: Submit answer for a question.
- `POST /api/oa/assessments/:id/submit`: Submit assessment for scoring (`ACTIVE -> SUBMITTED -> EVALUATED`).
- `GET /api/oa/assessments/:id/results`: Fetch evaluated results and weak topics.

---

## 5. System Integration

Emits events to `PieEventBus`:
- `OAAttemptCompleted`: Emitted upon test evaluation to update candidate readiness in PIE.
