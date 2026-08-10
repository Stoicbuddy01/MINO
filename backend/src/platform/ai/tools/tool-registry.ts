import type { AIToolContract } from '../types/ai.types';
import { pieService } from '../../../domains/pie/services/pie.service';

export class ToolRegistry {
  private tools = new Map<string, AIToolContract>();

  constructor() {
    this.registerDefaultTools();
  }

  private registerDefaultTools(): void {
    // 1. Candidate PIE Profile Reader
    this.registerTool({
      name: 'get_candidate_profile',
      description: 'Fetch candidate aggregate profile including overall readiness score, top skills, and target company alignments.',
      parameters: { type: 'object', properties: {} },
      execute: async (_, candidateId) => {
        return pieService.ensureProfile(candidateId);
      },
    });
  }

  public registerTool(tool: AIToolContract): void {
    this.tools.set(tool.name, tool);
  }

  public getTool(name: string): AIToolContract | undefined {
    return this.tools.get(name);
  }

  public listTools(): AIToolContract[] {
    return Array.from(this.tools.values());
  }
}

export const toolRegistry = new ToolRegistry();
