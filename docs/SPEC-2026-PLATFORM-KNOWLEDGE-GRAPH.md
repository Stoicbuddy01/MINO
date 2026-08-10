# SPEC-2026-PLATFORM-KNOWLEDGE-GRAPH: Platform Knowledge Graph Specification
**Version**: 1.0.0  
**Status**: APPROVED / CONSTITUTIONAL  
**Author**: Chief Software Architect  

---

## 1. Executive Summary

The **Platform Knowledge Graph (PKG)** is the single, canonical knowledge layer of Resume Platform V3. It decouples domain intelligence from duplicate static taxonomies by representing skills, technologies, topics, companies, roles, interview concepts, OA topics, and ATS keywords as unified nodes and typed directed edges (`PREREQUISITE_OF`, `REQUIRED_FOR_ROLE`, `REQUIRED_BY_COMPANY`, `ASSESSED_IN`).

---

## 2. Canonical Node & Edge Types

- **Node Types**: `SKILL`, `TOPIC`, `TECHNOLOGY`, `LANGUAGE`, `FRAMEWORK`, `DATABASE`, `CLOUD_SERVICE`, `TOOL`, `COMPANY`, `ROLE`, `PROJECT_TYPE`, `CERTIFICATION`, `INTERVIEW_CONCEPT`, `OA_TOPIC`, `ATS_KEYWORD`, `LEARNING_RESOURCE`.
- **Edge Types**: `PREREQUISITE_OF`, `REQUIRED_FOR_ROLE`, `REQUIRED_BY_COMPANY`, `RELATED_TO`, `PART_OF`, `USES`, `IMPLEMENTS`, `ASSESSED_IN`, `MENTIONED_IN_RESUME`, `TAUGHT_BY_RESOURCE`, `RECOMMENDED_AFTER`, `SUCCESSOR_OF`, `PREDECESSOR_OF`.

---

## 3. Core Graph Engine Algorithms (`graph.engine.ts`)

- **BFS Dependency Traversal**: Resolves transitive prerequisite chains for any topic or skill.
- **Shortest Path**: Computes minimal learning jump between candidate's current skills and target role requirements.
- **DAG Cycle Detection**: Guarantees acyclicity for prerequisite relationships.

---

## 4. REST APIs (`/api/knowledge`)

- `GET /api/knowledge/search?q=:query&type=:type`: Search canonical nodes.
- `GET /api/knowledge/node/:id`: Fetch node details.
- `GET /api/knowledge/dependencies?nodeKey=:key`: Resolve prerequisite dependency tree.
- `GET /api/knowledge/path?from=:k1&to=:k2`: Compute shortest graph path.
