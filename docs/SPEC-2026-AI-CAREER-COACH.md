# SPEC-2026-AI-CAREER-COACH: AI Career Coach Specification
**Version**: 1.0.0  
**Status**: APPROVED / CONSTITUTIONAL  
**Author**: Principal Software Architect  

---

## 1. Executive Summary

The **AI Career Coach (AICC)** is the intelligent reasoning and proactive mentorship layer of **Resume Platform V4 (AI Career Operating System)**. Located in `backend/src/domains/ai-coach`, it synthesizes Candidate Context from the **Platform Personalization Engine (PPE)** to rank real-time **Next Best Actions**, generate daily morning briefings, and provide an interactive conversational AI interface backed by the **AI Platform (AIP)** (Groq & Gemini models).

---

## 2. Core Architectural Capabilities

1. **Next Best Action Engine**: Ranks candidate priorities (`APPLY_JOB`, `TAILOR_RESUME`, `COMPLETE_LEARNING`, `TAKE_MOCK_OA`) dynamically.
2. **Specialized Advisor Architecture**:
   - `Career Strategist` (Role & target company roadmap)
   - `Resume Advisor` (ATS optimization & bullet formatting)
   - `Learning Mentor` (Spaced revision & topic mastery)
   - `Interview & OA Coach` (Mock assessment blueprints)
3. **Conversational Engine**: Grounded on candidate context, emitting responses via Groq & Gemini providers.

---

## 3. REST APIs (`/api/ai-coach`)

- `GET /api/ai-coach/briefing`: Daily morning briefing & Next Best Action stack.
- `POST /api/ai-coach/chat`: Grounded conversational chat query.
- `GET /api/ai-coach/insights`: Proactive career insights and performance metrics.
