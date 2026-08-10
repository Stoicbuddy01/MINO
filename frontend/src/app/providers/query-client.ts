import { QueryClient } from '@tanstack/react-query';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Data is fresh for 5 minutes before going stale
      staleTime: 1000 * 60 * 5,
      // Unused data kept in cache for 10 minutes before garbage collection
      gcTime: 1000 * 60 * 10,
      // Retry failed requests once before giving up
      retry: (failureCount, error: any) => {
        // Don't retry on 4xx errors (user/validation errors)
        if (error?.status && error.status >= 400 && error.status < 500) {
          return false;
        }
        // Retry up to 1 time on 5xx or network errors
        return failureCount < 1;
      },
      // Don't refetch when window regains focus
      refetchOnWindowFocus: false,
      // Refetch when network connection is restored
      refetchOnReconnect: true,
      // Don't refetch when component re-mounts if data is fresh
      refetchOnMount: false,
    },
    mutations: {
      // Retry mutations once on network failure
      retry: (failureCount) => failureCount < 1,
    },
  },
});

