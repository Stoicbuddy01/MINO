export interface GenerationOptions {
  model?: string;
  temperature?: number;
  maxTokens?: number;
  systemPrompt?: string;
  stopSequences?: string[];
}

export interface GenerationResult {
  text: string;
  providerId: string;
  model: string;
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
  latencyMs: number;
  cached: boolean;
}

export interface AIToolContract {
  name: string;
  description: string;
  parameters: Record<string, unknown>; // JSON Schema
  execute: (args: Record<string, unknown>, candidateId: string) => Promise<unknown>;
}

export interface AgentTaskRequest {
  agentId: 'career-coach' | 'resume-reviewer' | 'interview-coach' | 'learning-mentor';
  candidateId: string;
  userMessage: string;
  context?: Record<string, unknown>;
}

export interface AgentTaskResponse {
  agentId: string;
  reply: string;
  toolCallsExecuted: string[];
  telemetry: {
    latencyMs: number;
    tokensUsed: number;
    estimatedCostUsd: number;
  };
}

export interface AITelemetryMetric {
  id: string;
  timestamp: string;
  providerId: string;
  model: string;
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
  latencyMs: number;
  estimatedCostUsd: number;
  status: 'SUCCESS' | 'FALLBACK' | 'FAILED';
}
