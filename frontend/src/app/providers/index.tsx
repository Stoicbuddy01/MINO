import { RouterProvider } from 'react-router-dom';
import { router } from './router';

/**
 * Root provider composition.
 * RouterProvider is the top-level provider.
 * All other providers (QueryClient, Theme, MotionConfig) are composed
 * in the RootLayout component that wraps the route outlet.
 */
export function AppProviders() {
  return (
    <RouterProvider router={router} />
  );
}

export { queryClient } from './query-client';
export { useTheme } from './theme-provider';
export { motionConfig } from './motion-config';
export { router } from './router';
