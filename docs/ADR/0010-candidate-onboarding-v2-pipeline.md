# ADR 0010: Candidate Onboarding V2 & Platform Initialization Pipeline

**Status**: ACCEPTED  
**Date**: 2026-07-25  
**Context**: Resume Platform V4  

---

## Context & Problem Statement

Prior to V2, new candidates landed directly on dashboards without explicit goal setup or aggregate profile personalization. A mandatory onboarding gate was required to establish target role competencies, dream company priorities, and target preparation timelines before granting dashboard access.

---

## Decision Drivers

1. **Mandatory Entry Gate**: Enforce onboarding completion via `OnboardingGate.tsx`.
2. **Single Source of Truth**: Store candidate persona, target goal, dream company priorities, and auto-apply preferences inside Candidate Aggregate (`CandidateOnboardingStateV2`).
3. **Server-Side Initialization**: Execute an 11-step initialization pipeline before routing candidate to dashboard.
4. **Goal History**: Log immutable `CareerGoalVersion` history snapshots to Candidate Memory whenever goals are updated in settings.

---

## Decision Outcome

Created `backend/src/domains/onboarding` (Candidate Onboarding Engine V2) with `PlatformInitializationEngine`, `OnboardingProgressModel`, `CareerGoalHistoryModel`, REST APIs at `/api/onboarding`, and `OnboardingGate.tsx` frontend router gate.
