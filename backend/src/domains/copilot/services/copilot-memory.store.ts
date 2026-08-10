import type { CopilotActionItem, CopilotReasoningResult } from '../types/copilot.types';
import { logger } from '@shared/logger';

interface ChatTurn {
  id: string;
  candidateId: string;
  userQuery: string;
  reasoningResult: CopilotReasoningResult;
  timestamp: string;
}

const chatHistoryStore = new Map<string, ChatTurn[]>();

export class CopilotMemoryStore {
  /**
   * Save a chat turn to candidate's conversation memory
   */
  public saveTurn(candidateId: string, userQuery: string, reasoningResult: CopilotReasoningResult): ChatTurn {
    const history = chatHistoryStore.get(candidateId) || [];

    const turn: ChatTurn = {
      id: `turn_${Date.now()}`,
      candidateId,
      userQuery,
      reasoningResult,
      timestamp: new Date().toISOString(),
    };

    history.push(turn);
    if (history.length > 20) history.shift();

    chatHistoryStore.set(candidateId, history);
    logger.info(`[CopilotMemoryStore] Saved chat turn for candidate ${candidateId} (Intent: ${reasoningResult.intent})`);

    return turn;
  }

  /**
   * Get candidate chat history
   */
  public getHistory(candidateId: string): ChatTurn[] {
    return chatHistoryStore.get(candidateId) || [];
  }
}

export const copilotMemoryStore = new CopilotMemoryStore();
