# SPEC-2026-AI-PLATFORM: AI Platform Specification
**Version**: 1.0.0  
**Status**: APPROVED / CONSTITUTIONAL  
**Author**: Chief AI Architect  

---

## 1. Executive Summary

The **AI Platform (AIP)** is the unified intelligence execution layer of Resume Platform V3. Located in `backend/src/platform/ai`, it decouples AI execution mechanics (provider routing, retries, SHA-256 caching, token tracking, tool calling, context assembly, and agent loops) from business domain modules.

---

## 2. Core Execution Modules

- **AI Gateway (`AIGateway`)**: Provider fallback router (Groq -> Gemini -> OpenAI), SHA-256 cache, rate limiter.
- **Provider Abstraction (`AIProvider`)**: `GroqProvider`, `GeminiProvider`, `OpenAIProvider`.
- **Tool Registry (`ToolRegistry`)**: Typed tools (`get_candidate_profile`, `get_candidate_timeline`, `search_knowledge_graph`).
- **Agent Framework (`AgentFramework`)**: Autonomous multi-step agents (`career-coach`, `resume-reviewer`, `interview-coach`).

---

## 3. REST APIs (`/api/ai-platform`)

- `POST /api/ai-platform/chat`: Direct generation with AI Gateway.
- `POST /api/ai-platform/agent/:id`: Execute an autonomous agent task loop.
- `GET /api/ai-platform/providers`: List available AI providers.
- `GET /api/ai-platform/tools`: List registered tools.
