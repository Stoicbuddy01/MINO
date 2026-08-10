# SPEC-2026-PLATFORM-CORE: Platform Core Architecture Evolution
**Version**: 1.0.0  
**Status**: APPROVED / CONSTITUTIONAL  
**Author**: Principal Software Architect  
**Target System**: Resume Platform V2 (AI Career Operating System)

---

## Executive Summary & Principles

This specification defines the **Platform Core** constitution for **Resume Platform V2**. 

Resume Platform V2 is not a resume builder; it is a **Candidate-Centric AI Career Operating System**. The Platform Core provides the architectural foundation, bounded contexts, aggregate roots, AI Gateway, Knowledge Graph, Rule Engine, and SDK contracts that underpin all current and future modules (Jobs Engine, OA Engine, Career Coach, Auto Apply, Placement Simulator, etc.).

### Invariant Architectural Rules
1. **Candidate is the Primary Aggregate Root**: The Candidate context owns identity, overall career trajectory, and placement intelligence. Resumes, ATS reports, and interview sessions are child artifacts.
2. **Backend-Authoritative Modular Monolith**: All business logic, scoring, graph traversal, and AI orchestration remain strictly on the backend.
3. **PIE is the Sole Intelligence Producer**: All modules emit domain events to PIE or consume normalized intelligence from PIE. No module may compute standalone readiness or ununified skill scores.
4. **AI Gateway & Prompt Registry Abstraction**: No module may directly invoke LLM SDKs (Groq/Gemini). All AI calls route through the central AI Gateway and Prompt Registry.
5. **Zero Breaking Changes**: Existing REST API endpoints and data schemas must remain 100% backward compatible.

---

## 1. Platform Vision: The AI Career Operating System

```
                  ┌─────────────────────────────────────────┐
                  │          CANDIDATE AGGREGATE ROOT       │
                  └────────────────────┬────────────────────┘
                                       │
           ┌───────────────────────────┴───────────────────────────┐
           ▼                                                       ▼
┌──────────────────────────┐                             ┌──────────────────────────┐
│   Placement Intelligence │                             │    Knowledge Graph       │
│      Engine (PIE)        │                             │     Engine (Nodes)       │
└──────────┬───────────────┘                             └──────────┬───────────────┘
           │                                                        │
           ├───────────────────────┬────────────────────────────────┤
           ▼                       ▼                                ▼
┌────────────────────┐   ┌────────────────────┐          ┌────────────────────┐
│   Resume Domain    │   │  Interview Domain  │          │    DSA Domain      │
└────────────────────┘   └────────────────────┘          └────────────────────┘
           │                       │                                │
           ▼                       ▼                                ▼
┌────────────────────┐   ┌────────────────────┐          ┌────────────────────┐
│ Future: Jobs Engine│   │ Future: OA Engine  │          │Future: Career Coach│
└────────────────────┘   └────────────────────┘          └────────────────────┘
```

The system transitions from an artifact-centric model (**Resume -> ATS -> Tools**) to an intent-centric model (**Candidate -> Placement Intelligence -> Multimodal Execution**).

---

## 2. Domain-Driven Design (DDD) & Bounded Contexts

```mermaid
graph TD
    subgraph Core Domains
        Candidate[Candidate Context]
        PIE[PIE Context]
        Resume[Resume Context]
        Identity[Identity Context]
    end

    subgraph Supporting Domains
        ATS[ATS Context]
        CareerGap[Career Gap Context]
        DSA[DSA Context]
        Interview[Interview Context]
        OA[Future: OA Context]
        Jobs[Future: Jobs Context]
        AppTracker[Future: Application Tracker]
    end

    subgraph Generic Domains
        AIGateway[AI Gateway Context]
        PDFExport[PDF / Template Export Context]
        Storage[Storage Context]
        Notification[Notification Context]
        Observability[Telemetry & Metrics Context]
    end

    Candidate --> PIE
    Resume --> Candidate
    ATS --> PIE
    CareerGap --> PIE
    DSA --> PIE
    Interview --> PIE
    AIGateway --> Core Domains
    AIGateway --> Supporting Domains
```

### Domain Boundary Specifications

| Domain Type | Domain Name | Bounded Context Responsibility | Primary Aggregates | External Dependencies | Events Emitted |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Core** | **Candidate** | Candidate identity, global preferences, career target | `CandidateAggregate` | Identity | `CandidateRegistered`, `TargetRoleUpdated` |
| **Core** | **PIE** | Placement intelligence, readiness, recommendations | `PIEIntelligenceAggregate` | Candidate, KnowledgeGraph | `ReadinessUpdated`, `RecommendationGenerated` |
| **Core** | **Resume** | Resume CRUD, versions, structural JSON | `ResumeAggregate` | Candidate | `ResumeCreated`, `ResumeUpdated` |
| **Core** | **Identity** | Authentication, JWT, OAuth, accounts | `UserAggregate` | MongoDB | `UserAuthenticated`, `UserLoggedOut` |
| **Supporting**| **ATS** | Quality checks, readability, annotations | `AtsReportAggregate` | Resume, PIE | `ATSCompleted` |
| **Supporting**| **Career Gap**| Employment gap detection, narrative framing | `CareerGapAggregate` | Candidate, PIE | `CareerGapUpdated` |
| **Supporting**| **DSA** | Problem tracking, mastery scoring | `DsaProgressAggregate` | Candidate, PIE | `DSAProgressUpdated` |
| **Supporting**| **Interview** | Interview sessions, answer evaluation | `InterviewSessionAggregate` | Candidate, PIE | `InterviewCompleted` |
| **Generic** | **AI Gateway** | Provider routing, fallbacks, token telemetry | `AIGatewayContext` | Groq, Gemini | `AICallCompleted`, `AICallFailed` |
| **Generic** | **Export** | Puppeteer PDF generation, HTML layouts | `ExportContext` | Puppeteer | `ExportGenerated` |

---

## 3. Aggregate Roots & Lifecycle Rules

```
Candidate (Aggregate Root)
 ├── Resume (Child Aggregate)
 ├── PIE Profile (Child Aggregate)
 │    ├── Skill Graph Nodes
 │    └── Readiness Breakdown
 ├── Job Applications (Child Domain)
 └── Interview Sessions (Child Domain)
```

### Aggregate Specifications

1. **`CandidateAggregate`**:
   - **Root Key**: `candidateId` (User UUID / ObjectId)
   - **Invariants**: A Candidate can own multiple Resumes, but has **EXACTLY ONE** active `PIEProfile`.
   - **Consistency**: Strong consistency for identity; eventual consistency via Event Bus for downstream intelligence.

2. **`ResumeAggregate`**:
   - **Root Key**: `resumeId`
   - **Invariants**: Modifications increment `version` number and emit `ResumeUpdated`. Local subdocument IDs (`_id`) must remain unique strings across updates.

3. **`PIEIntelligenceAggregate`**:
   - **Root Key**: `candidateId`
   - **Invariants**: Aggregates graph nodes and readiness scores. Recalculations emit `ReadinessUpdated`.

4. **`JobApplicationAggregate` (Future)**:
   - **Root Key**: `applicationId`
   - **Invariants**: Tracks target job status (`draft`, `applied`, `oa_scheduled`, `interviewing`, `offered`, `rejected`).

---

## 4. Platform Module Registry Architectural Design

Every module registers itself in the **Platform Module Registry** at server initialization:

```typescript
export interface PlatformModuleDescriptor {
  id: string;                      // e.g. 'domain.ats', 'domain.pie'
  name: string;
  version: string;                 // SemVer e.g. '1.2.0'
  owner: string;                   // Team / Domain Lead
  status: 'active' | 'degraded' | 'maintenance' | 'disabled';
  dependencies: string[];          // Dependent module IDs
  featureFlagsRequired: string[];  // Active flags needed
  eventsPublished: string[];       // Emitted event names
  eventsConsumed: string[];        // Subscribed event names
  publicRoutesPrefix: string;      // REST prefix e.g. '/api/ats'
  healthCheck: () => Promise<{ healthy: boolean; details?: Record<string, unknown> }>;
}
```

---

## 5. Centralized AI Gateway & Prompt Registry

Modules **NEVER** instantiate `@google/genai` or `groq-sdk` directly. All requests pass through the **Platform AI Gateway**.

```
Module Invocation
       │
       ▼
┌──────────────────────────────────────────────────────────┐
│                      AI GATEWAY                          │
├──────────────────────────────────────────────────────────┤
│ 1. Validate Prompt Key & Variables (Prompt Registry)     │
│ 2. Check SHA-256 Response Cache (AICache)                │
│ 3. Select Provider Router (Primary: Groq, Backup: Gemini)│
│ 4. Execute Request with Timeout & Retry                  │
│ 5. Validate Output Schema (Zud / JsonObject)             │
│ 6. Record Telemetry (Tokens, Latency, Cost)              │
└──────────────────────────┬───────────────────────────────┘
                           │
                           ▼
                    Standardized Payload
```

### AI Gateway TypeScript Interface
```typescript
export interface AIGatewayRequest<T = unknown> {
  promptId: string;                 // Registered prompt ID e.g. 'ai.bullet.rewrite'
  variables: Record<string, unknown>;
  candidateId?: string;
  temperature?: number;
  maxTokens?: number;
  fallbackProvider?: 'groq' | 'gemini';
  responseSchema?: object;
}

export interface AIGatewayResponse<T = unknown> {
  success: boolean;
  data: T;
  providerUsed: 'groq' | 'gemini' | 'cache';
  modelUsed: string;
  tokensUsed: { prompt: number; completion: number; total: number };
  latencyMs: number;
  cachedHit: boolean;
}
```

---

## 6. Platform Knowledge Graph Engine

The **Knowledge Graph Engine** expands flat skill arrays into a multi-entity relational graph:

```
(Candidate) ──[HAS_SKILL]──► (Skill: React) ──[REQUIRES]──► (Skill: JavaScript)
    │                             │
    │                      [DEMONSTRATED_IN]
    │                             │
    ▼                             ▼
(Project: E-Commerce) ──[USES]──► (Skill: TypeScript) ──[ASKED_IN]──► (Company: Google)
```

### Edge Types
- `HAS_SKILL` (Candidate -> Skill, with confidence & strength)
- `DEMONSTRATED_IN` (Skill -> Project / Experience)
- `ASKED_IN` (Skill -> Company / Role)
- `PREREQUISITE_FOR` (Skill -> Skill)
- `TARGETS_ROLE` (Candidate -> Role)

---

## 7. Recommendation Pipeline Architecture

```
[Domain Signals] ──► [Normalizer] ──► [Rule Engine] ──► [Priority Engine] ──► [Task Generator] ──► [Dashboard API]
```

1. **Signals Phase**: Receives raw domain events (`ATSCompleted`, `DSAProgressUpdated`).
2. **Normalizer**: Standardizes signals into candidate strength/weakness vectors.
3. **Rule Engine**: Evaluates candidate state against data-driven rule criteria.
4. **Priority Engine**: Sorts priorities based on target company & role weights.
5. **Task Generator**: Produces actionable daily, weekly, and monthly tasks.

---

## 8. Data-Driven Rule Engine

Replaces hardcoded logic with a declarative **Rule Engine**:

```typescript
export interface PlatformRule {
  id: string;
  category: 'readiness' | 'learning_priority' | 'company_match' | 'role_match';
  condition: {
    field: string;               // e.g. 'skillGraph.React.confidence'
    operator: 'equals' | 'less_than' | 'greater_than' | 'contains' | 'missing';
    value: unknown;
  };
  action: {
    type: 'adjust_score' | 'add_recommendation' | 'set_priority';
    target: string;
    params: Record<string, unknown>;
  };
}
```

---

## 9. Platform SDK Layer

Every domain client interacts via typed **Platform SDK Interfaces**:

* `PieSDK`: Access candidate readiness, status, and profile views.
* `ResumeSDK`: Manage resume CRUD, section structures, and export formats.
* `SkillGraphSDK`: Traverse skills, add/verify skills, query prerequisites.
* `RecommendationSDK`: Fetch daily/weekly tasks and target roadmaps.
* `CompanySDK`: Fetch company target requirements, interview styles, and OA difficulty.

---

## 10. Multi-Tier Observability Architecture

1. **Metrics**: Real-time counter & latency trackers (`ai_latency_ms`, `pie_recalculation_time`, `event_bus_throughput`).
2. **Event Auditing**: Failed event retries are written to the `PieDeadLetterQueue` MongoDB collection.
3. **Telemetry**: AI token consumption and cost estimation logged per candidate request.

---

## 11. Strategic Documentation Roadmap

The following architectural document files will be updated to reflect this platform core constitution:

1. [docs/ARCHITECTURE.md](file:///c:/Users/ankit/resume-platform-v2/docs/ARCHITECTURE.md) - Update architecture diagrams, Candidate aggregate root design, and AI Gateway routing.
2. [docs/PROJECT_MASTER.md](file:///c:/Users/ankit/resume-platform-v2/docs/PROJECT_MASTER.md) - Document Platform Core specification approval and aggregate boundaries.
3. [docs/DOMAIN_OWNERSHIP.md](file:///c:/Users/ankit/resume-platform-v2/docs/DOMAIN_OWNERSHIP.md) - Update Bounded Context ownership matrix.
4. [docs/PIE_V1_SPEC.md](file:///c:/Users/ankit/resume-platform-v2/docs/PIE_V1_SPEC.md) - Document PIE evolution as part of Platform Core.
5. [docs/SYSTEM_ROADMAP.md](file:///c:/Users/ankit/resume-platform-v2/docs/SYSTEM_ROADMAP.md) - Outline future releases (Jobs, OA Engine, Career Coach, Auto Apply).

---

## 12. Future Module Contracts (Compatibility Specifications)

The Platform Core establishes contracts for upcoming modules:

* **Jobs Engine Contract**: Consumes Candidate Skill Graph & PIE Readiness to rank job matches.
* **OA (Online Assessment) Engine Contract**: Consumes PIE weak topics to generate target company mock tests.
* **Career Coach Contract**: Interactive conversational agent consuming Candidate Profile & Task Generator output.
* **Auto Apply Engine Contract**: Uses Candidate Aggregate + Resume Exporter to format applications.

---

## 13. Phased Execution Roadmap

| Phase | Title | Core Target | Verification |
| :--- | :--- | :--- | :--- |
| **Phase 1** | **Platform Core Constitution & Event Infrastructure** | `docs/SPEC-2026-PLATFORM-CORE.md`, `PieEventBus`, `PieDeadLetterQueue` | `npx tsc --noEmit` clean |
| **Phase 2** | **Central AI Gateway & Prompt Registry** | `AIGatewayService`, `PromptRegistry`, Provider Router | AI unit tests & cache verification |
| **Phase 3** | **Unified Candidate Aggregate & Storage** | Update `PieProfileModel`, `UnifiedCandidateProfile` API | Database contract verification |
| **Phase 4** | **Knowledge Graph Engine** | `SkillGraphEngine`, graph traversal, node links | Traversal unit tests |
| **Phase 5** | **Readiness & Recommendation Pipeline** | `ReadinessEngine`, `RuleEngine`, `RecommendationEngine` | Score accuracy & task test suite |
| **Phase 6** | **Company & Role Catalogs Integration** | `CompanyCatalogService`, `RoleCatalogService` | Data catalog integration |
| **Phase 7** | **Domain Module Integration & Platform SDKs** | `PieSDK`, `ResumeSDK`, event emitters in ATS/Resume/Gap/DSA/Interview | Cross-module flow verification |
| **Phase 8** | **Documentation Finalization & Build Audit** | Update `ARCHITECTURE.md`, `PROJECT_MASTER.md`, `DOMAIN_OWNERSHIP.md` | Full build verification |

---

## Conclusion & Architectural Sign-Off

`docs/SPEC-2026-PLATFORM-CORE.md` establishes the permanent architectural foundation for **Resume Platform V2**. By enforcing Candidate Aggregate Root ownership, an AI Gateway, Knowledge Graph, Rule Engine, and typed Event Architecture, the platform guarantees scalability, clean code isolation, and long-term maintainability.
