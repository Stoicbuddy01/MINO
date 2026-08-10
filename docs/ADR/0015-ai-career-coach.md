# ADR 0015: AI Career Coach as Intelligent Reasoning Layer

**Status**: ACCEPTED  
**Date**: 2026-07-25  
**Context**: Resume Platform V4  

---

## Context & Problem Statement

Candidates required proactive mentorship and dynamic action prioritization rather than static dashboard widgets.

---

## Decision Drivers

1. **Grounded AI Mentorship**: Synthesize candidate readiness, learning state, and job opportunities from PPE into proactive daily briefings.
2. **Next Best Action Engine**: Dynamically rank actions based on priority score weights.
3. **Specialized Advisor Framework**: Organize AI reasoning into Career Strategist, Resume Advisor, Learning Mentor, and Interview/OA Coaches.

---

## Decision Outcome

Created `backend/src/domains/ai-coach` with `NextBestActionEngine`, `AICoachService`, REST APIs at `/api/ai-coach`, and `AICoachPage` / `AIChatDrawer` frontend views.
