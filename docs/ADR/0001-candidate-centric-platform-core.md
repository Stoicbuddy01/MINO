# ADR 0001: Evolving to a Candidate-Centric Platform Core Architecture

**Status**: ACCEPTED  
**Date**: 2026-07-25  
**Context**: Resume Platform V2  

---

## Context & Problem Statement

Resume Platform V2 initially started as a resume builder and parsing tool. Over time, features like ATS Scoring, Career Gap analysis, Interview Prep, DSA Prep, and Placement Intelligence (PIE) were added as standalone modules. 

However, each module derived skill extractions, score readiness, and recommendations independently. This duplicated logic, created inconsistency across candidate reports, and made scaling to future features (Jobs Engine, OA Engine, Career Coach) complex and error-prone.

---

## Decision Drivers

1. **Eliminate Intelligence Duplication**: Placement intelligence must be calculated ONCE by PIE and consumed by all modules.
2. **Candidate-First Aggregate Root**: The primary entity in the system must be the **Candidate**, with Resumes, ATS reports, and interview sessions acting as child artifacts.
3. **AI Gateway & Prompt Separation**: LLM calls must be isolated behind an AI Gateway with caching, fallback (Groq -> Gemini), and prompt versioning.
4. **Zero Downtime & Backward Compatibility**: Existing REST APIs must remain completely operational without breaking existing frontend clients.

---

## Considered Options

1. **Option A: Status Quo (Module-Centric)**: Keep modules computing standalone scores and intelligence.
   - *Rejected*: Leads to inconsistent candidate scoring and unscalable maintenance overhead.
2. **Option B: Microservices Architecture**: Immediately split each domain into separate Node.js microservices.
   - *Rejected*: Adds premature operational overhead, latency, and deployment complexity at current scale.
3. **Option C: Candidate-Centric Modular Monolith with Event Bus & Platform Core (CHOSEN)**: Evolve the backend into a modular monolith where Candidate is the aggregate root, PIE is the intelligence authority, and modules communicate via an internal Event Bus.

---

## Decision Outcome

Option C was selected and specified in `docs/SPEC-2026-PLATFORM-CORE.md`.

### Consequences & Positive Impacts:
* **Single Source of Truth**: Candidate readiness and skill graphs are consistent across the entire platform.
* **High Performance**: Heavy computations run asynchronously via events and background queues.
* **Pluggable Architecture**: Future features (Jobs Engine, OA Engine, Career Coach) can consume PIE intelligence directly out-of-the-box.
* **Cost Efficiency**: AI Gateway response caching reduces LLM token consumption by preventing redundant API hits.
