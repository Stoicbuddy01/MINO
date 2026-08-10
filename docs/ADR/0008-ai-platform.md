# ADR 0008: AI Platform (Centralized Intelligence Execution Layer)

**Status**: ACCEPTED  
**Date**: 2026-07-25  
**Context**: Resume Platform V3  

---

## Context & Problem Statement

Prior to Platform V3, business domains built isolated LLM prompt strings and called provider SDKs directly. This duplicated provider error handling, token tracking, and tool execution logic across domain boundaries.

---

## Decision Drivers

1. **Provider Independence**: Seamless fallback from Groq to Gemini or OpenAI without mutating business logic.
2. **Tool-Assisted Reasoning**: Standardized tool interface exposing PIE profiles, Memory timelines, and Knowledge Graph nodes to AI agents.
3. **Telemetry & Caching**: SHA-256 caching and token cost tracking across all AI operations.

---

## Decision Outcome

Created `backend/src/platform/ai` (AI Platform) containing `AIGateway`, `AIProvider` abstractions, `ToolRegistry`, `AgentFramework`, and REST endpoints at `/api/ai-platform`.
