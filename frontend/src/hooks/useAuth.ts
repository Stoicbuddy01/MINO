import { useAuthStore } from '@stores/auth.store';

/**
 * Convenience hook for accessing auth store.
 * Prevents need to import useAuthStore directly throughout the app.
 */
export function useAuth() {
  return useAuthStore();
}

export default useAuth;
