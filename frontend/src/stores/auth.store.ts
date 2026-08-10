import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface User {
  _id: string;
  email: string;
  name: string;
  avatar?: string;
  plan?: string;
}

interface AuthStore {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  setUser: (user: User | null) => void;
  setLoading: (loading: boolean) => void;
  logout: () => Promise<void>;
  demoLogin: () => Promise<void>;
  bootstrap: () => Promise<void>;
}

/**
 * Auth store manages user session state.
 * Persists minimal user info to localStorage for session recovery.
 * Bootstrap() fetches current user on app mount to verify token validity.
 *
 * IMPORTANT:
 * - Token is in HttpOnly cookie, never stored in store
 * - Only user info (non-sensitive) persisted
 * - Server is authoritative source of truth
 */
export const useAuthStore = create<AuthStore>()(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,
      isLoading: false,

      setUser: (user) =>
        set({
          user,
          isAuthenticated: user !== null,
        }),

      setLoading: (isLoading) => set({ isLoading }),

      logout: async () => {
        set({ isLoading: true });
        try {
          const { api } = await import('@services/api');
          await api.post('/auth/logout');
        } catch (error) {
          // Silent fallback if API logout fails
        } finally {
          // Clear query client cache
          try {
            const { queryClient } = await import('../app/providers/query-client');
            queryClient.clear();
          } catch (e) {
            // Ignored
          }
          set({
            user: null,
            isAuthenticated: false,
            isLoading: false,
          });
        }
      },

      demoLogin: async () => {
        set({ isLoading: true });
        try {
          const { api } = await import('@services/api');
          const response = await api.post('/auth/demo-login');
          const userResult = response.data?.data?.user as User | null;

          if (userResult) {
            set({
              user: userResult,
              isAuthenticated: true,
            });
          } else {
            throw new Error('Failed to retrieve user data from demo login');
          }
        } catch (error) {
          set({
            user: null,
            isAuthenticated: false,
          });
          throw error;
        } finally {
          set({ isLoading: false });
        }
      },

      bootstrap: async () => {
        set({ isLoading: true });
        try {
          // Dynamically import to avoid circular dependencies
          const { api } = await import('@services/api');

          // Call GET /api/auth/me to verify current session
          const response = await api.get('/auth/me');
          const userResult = response.data?.data?.user as User | null | undefined;

          if (userResult) {
            set({
              user: userResult,
              isAuthenticated: true,
            });
          } else {
            set({
              user: null,
              isAuthenticated: false,
            });
          }
        } catch (error) {
          // Failed to fetch user (network error, no session, etc.)
          // This is expected if user has no session - don't treat as error
          set({
            user: null,
            isAuthenticated: false,
          });
        } finally {
          set({ isLoading: false });
        }
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);
