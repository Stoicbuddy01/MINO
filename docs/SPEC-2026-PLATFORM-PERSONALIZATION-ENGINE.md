# SPEC-2026-PLATFORM-PERSONALIZATION-ENGINE: Platform Personalization Engine Specification
**Version**: 1.0.0  
**Status**: APPROVED / CONSTITUTIONAL  
**Author**: Principal Software Architect  

---

## 1. Executive Summary

The **Platform Personalization Engine (PPE)** is the **CENTRAL BRAIN** of Resume Platform V4 (AI Career Operating System). Located in `backend/src/domains/personalization`, it synthesizes Candidate Aggregate updates and domain events into a unified, read-optimized `CandidateContext`.

No domain owns personalization logic; all modules consume candidate context slices from the PPE.

---

## 2. Core Architectural Capabilities

1. **Candidate Context Aggregator**: Synthesizes Candidate Aggregate, PIE readiness, learning state, job recommendations, and AI prompts into `CandidateContext`.
2. **Personalization Rule Engine**: Applies Candidate Persona rules (`Student`, `Experienced`), Target Role rules (`Frontend`, `Backend`), and Target Company rules (`Google`, `Amazon`).
3. **High-Speed Caching**: In-memory & Redis-ready caching (`PersonalizationCacheService`) with 15-min TTL and explicit invalidation upon aggregate updates.

---

## 3. REST APIs (`/api/personalization`)

- `GET /api/personalization/context`: Fetch unified candidate personalization context.
- `GET /api/personalization/dashboard`: Fetch pre-built dynamic dashboard widget payload.
- `POST /api/personalization/recalculate`: Force recalculation of candidate context.
