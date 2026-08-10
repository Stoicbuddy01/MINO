# SPEC-2026-CANDIDATE-MEMORY-ENGINE: Candidate Memory Engine Specification
**Version**: 1.0.0  
**Status**: APPROVED / CONSTITUTIONAL  
**Author**: Principal Software Architect  

---

## 1. Executive Summary

The **Candidate Memory Engine (CME)** is the long-term historical memory of Resume Platform V2. It is an **append-only, observation-only bounded context** that records, analyzes, and compares the historical evolution of candidates across the platform.

---

## 2. Architectural Invariants

1. **Append-Only Timeline**: Events are logged chronologically and are immutable.
2. **Frozen Point-in-Time Snapshots**: Snapshots capture state frozen at a specific moment.
3. **Observation Only**: CME listens to all domain events via `PieEventBus` but **NEVER** mutates or modifies state in other domains.

---

## 3. Core Specialized Engines

- **Timeline Engine** (`timeline.engine.ts`): Manages append-only activity feed.
- **Snapshot Engine** (`snapshot.engine.ts`): Creates immutable candidate state snapshots.
- **Difference Engine** (`diff.engine.ts`): Compares any two snapshots to derive readiness & skill deltas.
- **Milestone Engine** (`milestone.engine.ts`): Evaluates milestone achievement rules.

---

## 4. REST APIs (`/api/memory`)

- `GET /api/memory/timeline`: Fetch chronological activity log.
- `GET /api/memory/snapshots`: Fetch immutable state snapshots.
- `GET /api/memory/milestones`: Fetch unlocked milestone badges.
- `GET /api/memory/diff?from=:id1&to=:id2`: Compare two snapshots.
- `POST /api/memory/snapshot`: Manually trigger a snapshot creation.
