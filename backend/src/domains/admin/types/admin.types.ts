export interface FeatureFlagItem {
  key: string;
  name: string;
  description: string;
  enabled: boolean;
  targetAudience: 'ALL' | 'BETA_TESTERS' | 'RECRUITERS_ONLY' | 'ADMINS_ONLY';
  updatedAt: string;
}

export interface AIOperationsMetrics {
  providerHealth: Array<{ provider: 'GROQ' | 'GEMINI' | 'OPENAI'; status: 'HEALTHY' | 'DEGRADED'; latencyMs: number }>;
  totalTokenUsage24h: number;
  estimatedCost24h: number;
  requestsPerMinute: number;
  errorRatePercentage: number;
}

export interface SystemMetricsPayload {
  uptimeSeconds: number;
  activeUsers24h: number;
  totalApplicationsSubmitted: number;
  totalOAsCompleted: number;
  memoryUsageMb: number;
  cpuLoadPercentage: number;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actor: string;
  action: string;
  targetResource: string;
  ipAddress: string;
}
