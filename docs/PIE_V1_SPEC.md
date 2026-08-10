# Placement Intelligence Engine (PIE) V1 & V2 Specification

## Purpose

PIE is the platform’s central intelligence layer and acts as the intelligence core of the **Candidate Aggregate Root** defined in [docs/SPEC-2026-PLATFORM-CORE.md](file:///c:/Users/ankit/resume-platform-v2/docs/SPEC-2026-PLATFORM-CORE.md). It is the single source of truth for candidate, resume, skill, company, role, readiness, recommendation, learning, and progress intelligence.

All current and future modules must read from PIE instead of re-deriving the same analysis independently.

## Architectural Principle

Resume ingestion happens once. Analysis happens once. Every downstream module consumes normalized intelligence artifacts from PIE.

```
Resume
  ↓
PIE analysis + normalization
  ↓
Unified Candidate Profile
  ↓
Module-specific consumption
```

## Scope

PIE owns the following intelligence layers:

- Candidate intelligence
- Resume intelligence
- Skill intelligence
- Project intelligence
- Company intelligence
- Role intelligence
- Readiness intelligence
- Recommendation intelligence
- Learning intelligence
- Progress intelligence

Modules contribute signals to PIE, but they do not own these intelligence layers.

## Canonical Profile

The canonical candidate profile should represent one candidate across all resumes and analysis versions.

```typescript
CandidateProfile {
  candidateId
  activeResumeVersion
  education[]
  experience[]
  projects[]
  skills[]
  certifications[]
  achievements[]
  github?
  linkedin?
  portfolio?
  profileVersion
  resumeVersion
  skillVersion
  recommendationVersion
}
```

PIE must prevent duplication of the same entity in multiple module-owned stores.

## Skill Graph

Skills are stored as a graph, not flat strings. Each node should capture:

- name
- confidence
- source
- lastUpdated
- verified
- importance
- category
- relatedSkills
- strengthScore

The graph should support related-skill traversal, confidence updates, and importance ranking.

## Company Intelligence

Company profiles should track target-company intelligence:

- tier
- hiring pattern
- preferred skills
- interview difficulty
- OA difficulty
- interview rounds
- frequently asked topics
- preferred projects
- resume preference
- expected experience

## Role Intelligence

Role profiles should track required and preferred competencies per role category, such as frontend, backend, data, ML, or general SWE.

## Readiness Engine

PIE must compute readiness scores across key dimensions:

- resume
- projects
- skills
- DSA
- interview
- OA
- communication
- experience
- career gap

PIE also computes company readiness and role readiness as separate views over the same candidate graph.

## Learning Priority Engine

Every weakness is assigned a priority:

- critical
- high
- medium
- low

Priority should be influenced by target company, target role, current readiness, interview trends, career gap, and skill importance.

## Event Model

PIE is event-driven. The engine listens for domain changes and recalculates only affected slices.

Example events:

- ResumeUploaded
- ResumeUpdated
- SkillAdded
- SkillRemoved
- CareerGapUpdated
- DSAProgressUpdated
- InterviewCompleted
- OACompleted

## Module Contract

Every module should expose a consistent contract:

- Read()
- Update()
- Subscribe()
- Invalidate()

No module should directly read or mutate another module’s internal analysis state.

## Cache And Versioning

PIE should support:

- memory cache
- Redis cache
- incremental refresh
- background refresh
- profile versioning
- resume versioning
- skill versioning
- recommendation versioning

Versioning must support rollback and stale-data detection.

## Consumption Rules

Current and future modules must use PIE outputs:

- Resume Analyzer writes resume intelligence into PIE
- Career Gap writes gap priorities into PIE
- DSA Engine requests recommended topics from PIE
- Interview Prep requests weak areas from PIE
- OA Engine requests weak coding, aptitude, and CS subject areas from PIE
- Jobs Intelligence requests company, role, and readiness signals from PIE
- Dashboard renders aggregated PIE views

## Frontend Surface

PIE should have a dedicated `/intelligence` experience showing:

- overall readiness
- skill graph
- company readiness
- role readiness
- career gap
- learning priorities
- recommended tasks
- progress timeline
- upcoming goals
- module health

## Admin Surface

Internal admin tooling should expose:

- company intelligence
- role intelligence
- skill taxonomy
- recommendation rules
- priority rules
- system health

## Testing Expectations

The PIE test suite should verify:

- resume analysis updates PIE
- career gap updates PIE
- DSA consumes PIE recommendations
- interview prep consumes PIE recommendations
- readiness recalculates correctly
- events fire correctly
- cache invalidation works
- incremental recomputation works
- duplicate analysis does not occur
- modules remain decoupled

## V1 Success Criteria

PIE V1 is successful when the platform behaves like a single AI-powered placement operating system instead of a set of isolated tools.

The invariant is simple: PIE is the only source of placement intelligence.
