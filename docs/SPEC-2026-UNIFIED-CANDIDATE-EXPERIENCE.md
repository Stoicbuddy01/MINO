# SPEC-2026-UNIFIED-CANDIDATE-EXPERIENCE: Platform V3 Specification
**Version**: 3.0.0  
**Status**: APPROVED / CONSTITUTIONAL  
**Author**: Principal Product Architect  

---

## 1. Executive Summary

**Platform V3: Unified Candidate Experience (UCX)** evolves Resume Platform V2 into a single, cohesive **AI Career Operating System**.

It provides a unified presentation layer in `frontend/src/platform` that aggregates intelligence signals across all backend bounded contexts (PIE, Resume, ATS, Adaptive Learning, OA Engine, Candidate Memory, and Orchestration Engine).

---

## 2. Core Experience Elements

1. **Widget-Based Platform Dashboard**:
   - `ReadinessWidget`: Overall readiness score ring & dimension breakdown.
   - `CompanyReadinessWidget`: Target company alignment cards (Google, Amazon, Microsoft, TCS).
   - `RoleReadinessWidget`: Role competency match ratings.
   - `Adaptive Learning`: Today's study tasks & spaced revision items.
   - `Memory Activity Stream`: Append-only chronological timeline feed.

2. **Global Command Center (`Cmd+K` / `Ctrl+K`)**:
   - Instant command palette for quick navigation and actions ("Start Google Mock", "View Amazon Readiness", "Open Spaced Revision Queue").

3. **Target Company & Role Views**:
   - Dedicated pages (`/company/:id` and `/role/:id`) displaying hiring patterns, test durations, skill match matrices, and required skill gaps.

4. **Notification Center**:
   - Global drawer rendering spaced revision reminders, milestone unlocks, and ATS optimization suggestions.
