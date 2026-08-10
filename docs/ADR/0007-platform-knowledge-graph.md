# ADR 0007: Platform Knowledge Graph (Canonical Shared Knowledge Layer)

**Status**: ACCEPTED  
**Date**: 2026-07-25  
**Context**: Resume Platform V3  

---

## Context & Problem Statement

Prior to Platform V3, multiple domains (Learning, OA, ATS, Companies Catalog, Roles Catalog) maintained isolated static lists of skills, technologies, and topics. This led to duplication and inconsistencies across features.

---

## Decision Drivers

1. **Single Source of Knowledge**: Every skill, technology, role, and ATS keyword must exist exactly once.
2. **Typed Graph Relationships**: Ability to navigate `PREREQUISITE_OF`, `REQUIRED_BY_COMPANY`, and `ASSESSED_IN` edges.
3. **Graph Algorithms**: Fast BFS dependency resolution and shortest path calculations.

---

## Decision Outcome

Created `backend/src/domains/knowledge` (Platform Knowledge Graph) with `GraphNodeModel`, `GraphEdgeModel`, `GraphEngine`, and REST endpoints at `/api/knowledge`.
