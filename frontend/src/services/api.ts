import axios, { type AxiosError, type AxiosInstance } from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

export interface ApiError {
  code: string;
  message: string;
  details?: Record<string, unknown>;
  status?: number;
}

interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: Record<string, unknown>;
  };
  timestamp: string;
}

/**
 * Normalizes various error types into consistent ApiError format.
 */
export function normalizeError(error: unknown, fallbackStatus?: number): ApiError {
  // Already normalized
  if (typeof error === 'object' && error !== null && 'code' in error && 'message' in error) {
    return error as ApiError;
  }

  // Axios error
  if (axios.isAxiosError(error)) {
    const status = error.response?.status || fallbackStatus;
    const apiData = error.response?.data as ApiResponse<unknown> | undefined;

    if (apiData?.error) {
      return {
        code: apiData.error.code,
        message: apiData.error.message,
        details: apiData.error.details,
        status,
      };
    }

    if (status === 401) {
      return {
        code: 'UNAUTHORIZED',
        message: 'Session expired or unauthorized',
        status: 401,
      };
    }

    if (status === 403) {
      return {
        code: 'FORBIDDEN',
        message: 'You do not have permission to access this resource',
        status: 403,
      };
    }

    if (status === 404) {
      return {
        code: 'NOT_FOUND',
        message: 'Resource not found',
        status: 404,
      };
    }

    if (status && status >= 500) {
      return {
        code: 'SERVER_ERROR',
        message: 'Server error occurred',
        status,
      };
    }

    return {
      code: 'REQUEST_FAILED',
      message: error.message || 'Request failed',
      status,
    };
  }

  // Network error
  if (error instanceof Error) {
    return {
      code: 'NETWORK_ERROR',
      message: error.message || 'Network request failed',
    };
  }

  // Unknown error
  return {
    code: 'UNKNOWN_ERROR',
    message: 'An unknown error occurred',
  };
}

/**
 * Centralized API client with:
 * - Base URL configuration
 * - Request/response interceptors
 * - Error normalization
 * - Auth token injection (from cookies)
 * - Automatic logout on 401
 */
export const createApiClient = (): AxiosInstance => {
  const client = axios.create({
    baseURL: API_BASE_URL,
    withCredentials: true, // Include cookies for JWT auth
    timeout: 30000,
  });

  // Request interceptor: validate request
  client.interceptors.request.use(
    (config) => {
      // Token in HttpOnly cookie, no manual injection needed
      return config;
    },
    (error) => Promise.reject(normalizeError(error))
  );

  // Response interceptor: handle all responses and errors
  client.interceptors.response.use(
    (response) => response,
    async (error: AxiosError<ApiResponse<unknown>>) => {
      const normalized = normalizeError(error);

      // Handle 401 Unauthorized - likely token expired or session invalid
      if (normalized.status === 401) {
        // Dynamically import to avoid circular imports
        const { useAuthStore } = await import('@stores/auth.store');
        useAuthStore.getState().logout();

        // Only redirect if not already on auth page
        const currentPath = window.location.pathname;
        if (!currentPath.startsWith('/auth')) {
          window.location.href = '/auth/login';
        }
      }

      return Promise.reject(normalized);
    }
  );

  return client;
};

export const api = createApiClient();

export default api;


