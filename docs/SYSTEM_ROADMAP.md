# System Evolution Roadmap: Resume Platform V2
**Version**: 2026.1  
**Status**: ACTIVE ARCHITECTURAL ROADMAP

---

## 1. Vision & Architecture Paradigm

Resume Platform V2 is an **AI Career Operating System**. All candidate features derive intelligence from the **Placement Intelligence Engine (PIE)** and adhere to the **Candidate-First Aggregate Root** pattern defined in [docs/SPEC-2026-PLATFORM-CORE.md](file:///c:/Users/ankit/resume-platform-v2/docs/SPEC-2026-PLATFORM-CORE.md).

```
   ┌─────────────────────────────────────────────────────────────┐
   │                  Platform Core Foundation                   │
   │  - Candidate Aggregate Root   - AI Gateway & Prompt Reg.    │
   │  - PIE Central Intelligence   - Platform Event Bus & DLQ    │
   │  - Knowledge Graph Engine     - Rule & Readiness Engine     │
   └──────────────────────────────┬──────────────────────────────┘
                                  │
    ┌─────────────────────────────┼─────────────────────────────┐
    ▼                             ▼                             ▼
┌──────────────────────┐  ┌──────────────────────┐  ┌──────────────────────┐
│  Phase 1-4 (Active)  │  │ Phase 5-6 (Upcoming) │  │ Phase 7-8 (Future)   │
│ - Resume Builder     │  │ - Jobs Engine        │  │ - Auto Apply Engine  │
│ - ATS Scorer         │  │ - OA Mock Engine     │  │ - Offer Predictor    │
│ - Career Gap         │  │ - Career Coach Agent │  │ - Placement Simulator│
│ - DSA & Interview    │  │ - Application Tracker│  │ - Referral Network   │
└──────────────────────┘  └──────────────────────┘  └──────────────────────┘
```

---

## 2. Core Milestones & Feature Timeline

### Milestone 1: Platform Core & PIE Evolution (Current Release)
- ✅ **SPEC-2026-PLATFORM-CORE**: Constitutional specification and Bounded Context definitions.
- ✅ **PIE Event Bus & DLQ**: Asynchronous strongly-typed domain events with dead-letter queue persistence.
- ✅ **Knowledge Graph Engine**: Skill node links, prerequisite traversal, and strength scoring.
- ✅ **Centralized Readiness & Rule Engine**: Single authority for weighted 0-100 candidate readiness scores.
- ✅ **AI Gateway & Prompt Registry Abstraction**: Central router for Groq & Gemini with SHA-256 caching.
- ✅ **Candidate Memory Engine (CME)**: Append-only timeline, immutable state snapshots, snapshot comparison delta engine, and milestone achievements.
- ✅ **Platform Knowledge Graph (PKG)**: Canonical node taxonomy, typed edges, BFS dependency resolution, and shortest path algorithms.
- ✅ **AI Platform (AIP)**: Centralized AI Gateway, Provider Abstractions (Groq/Gemini), Tool Registry, Agent Framework, and AI Telemetry.
- ✅ **Candidate Onboarding & Goal Setup (V2)**: Mandatory onboarding gate (`OnboardingGate`), 8-step wizard, Candidate Persona, 11-step Platform Initialization Engine, and Career Goal Versioning.
- ✅ **Platform Personalization Engine (PPE V1)**: Central Brain synthesizing Candidate Aggregate into read-optimized `CandidateContext`, Personalization Rule Engine, 9 Domain Context Builders, and React Context.
- ✅ **Jobs Experience (V2)**: Personalized Job Feed driven by PPE CandidateContext, real-time Gap Analysis Engine, embedded OA & Interview preparation roadmaps, and direct ALE application tracking.
- ✅ **Auto Apply Workflow Engine (AAWE V1)**: Candidate preference-driven automation pipeline, pluggable submission providers, Approval Center (`MANUAL`, `SEMI_AUTOMATIC`, `FULLY_AUTOMATIC`), and ALE application registration.
- ✅ **AI Career Coach (AICC V1)**: Intelligent reasoning layer, Next Best Action Engine, specialized advisor framework, daily morning briefing, and interactive grounded conversational AI hub.
- ✅ **OA Assessment Platform (OAAP V2)**: Interactive execution layer for company online assessments, automated coding & MCQ evaluation engine, ALE milestone sync (`OA_COMPLETED`), and learning loop feedback.
- ✅ **Recruiter Portal (RP V1)**: Multi-tenant employer portal, job publishing suite, candidate pipeline Kanban board, AI Recruiter Assistant, and ALE stage synchronization.
- ✅ **Platform Administration & Operations (PAO V1)**: Internal governance OS, real-time feature flag engine, AI Gateway telemetry (Groq, Gemini, token usage, latency), and system observability.
- ✅ **Job Ingestion Platform (JIP V1)**: Infrastructure backbone for multi-provider job discovery (Greenhouse, Lever adapters), field normalization, deduplication engine, AI skill enrichment pipeline, and Admin Management Console.













### Milestone 2: Intelligent Job Matching & OA Assessment (Q3 2026)
- ✅ **OA Intelligence & Assessment Engine**: Dynamic Provider-based assessment builder, 8-state state machine, scoring & evaluation engines, company OA catalogs, and PIE event publishing.
- 🔲 **Jobs Engine**: Consumes Candidate Skill Graph & PIE Readiness to provide real-time role matching scores.
- 🔲 **Application Tracker**: Centralized dashboard to track applied jobs, interview loops, and offer statuses.


### Milestone 3: AI Career Coach & Auto-Apply (Q4 2026)
- 🔲 **Interactive AI Career Coach**: Conversational agent consuming Candidate Profile and daily task priorities.
- 🔲 **Auto Apply Engine**: Automated form filler and resume customizer per target job listing.
- 🔲 **Placement Simulator**: Monte Carlo simulation estimating offer probability based on readiness scores.

---

## 3. Invariant Architectural Guarantees

1. **Backend-Authoritative Modular Monolith**: Zero business logic, scoring algorithms, or AI prompt execution on the frontend.
2. **Backward Compatibility**: Existing REST API endpoints (`/api/resumes`, `/api/ats/analyze`, `/api/pie/profile`) will maintain stable JSON contracts.
3. **Plug-and-Play Module Registry**: New domains implement standard lifecycle interfaces without modifying core routing.
