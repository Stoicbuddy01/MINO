import { useState, useRef, useCallback } from 'react';
import axios from 'axios';
import api from '@/services/api';

export type AIMode = 'rewrite' | 'clarity' | 'quantify' | 'technical' | 'leadership' | 'shorten';

export interface BulletAIState {
  /** The mode that was requested */
  mode: AIMode | null;
  /** Whether a request is currently in flight */
  isLoading: boolean;
  /** The returned suggestion text */
  suggestion: string | null;
  /** Error message if the request failed */
  error: string | null;
}

const initialState: BulletAIState = {
  mode: null,
  isLoading: false,
  suggestion: null,
  error: null,
};

export function useBulletAI() {
  const [state, setState] = useState<BulletAIState>(initialState);
  const abortRef = useRef<AbortController | null>(null);

  /**
   * Request an AI suggestion for the given bullet text + mode.
   * Automatically cancels any in-flight request before starting a new one.
   */
  const requestSuggestion = useCallback(async (
    bullet: string,
    mode: AIMode,
    type: 'bullet' | 'summary' | 'project' | 'achievement' = 'bullet'
  ) => {
    // Cancel any previous in-flight request
    if (abortRef.current) {
      abortRef.current.abort();
    }

    const controller = new AbortController();
    abortRef.current = controller;

    setState({ mode, isLoading: true, suggestion: null, error: null });

    try {
      const response = await api.post(
        '/ai/improve-bullet',
        { bullet, mode, type },
        { signal: controller.signal }
      );

      // Don't update state if this request was aborted
      if (controller.signal.aborted) return;

      const data = response.data;
      if (data.success && data.data?.suggestion) {
        setState({
          mode,
          isLoading: false,
          suggestion: data.data.suggestion,
          error: null,
        });
      } else {
        setState({
          mode,
          isLoading: false,
          suggestion: null,
          error: data.error?.message || 'Unexpected response from AI service',
        });
      }
    } catch (err: any) {
      // Ignore aborted/canceled requests robustly
      if (
        axios.isCancel(err) ||
        err?.code === 'ERR_CANCELED' ||
        err?.name === 'CanceledError' ||
        err?.message === 'canceled'
      ) {
        return;
      }

      const errorMessage = err.response?.data?.error?.message || err?.message || 'Failed to get AI suggestion';

      setState({
        mode,
        isLoading: false,
        suggestion: null,
        error: errorMessage,
      });
    }
  }, []);


  /**
   * Cancel any in-flight request and reset state back to idle.
   */
  const cancel = useCallback(() => {
    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
    }
    setState(initialState);
  }, []);

  /**
   * Reset state after accepting or rejecting a suggestion.
   */
  const dismiss = useCallback(() => {
    setState(initialState);
  }, []);

  return {
    ...state,
    requestSuggestion,
    cancel,
    dismiss,
  };
}

export default useBulletAI;
