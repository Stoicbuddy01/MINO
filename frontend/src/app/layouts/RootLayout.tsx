import { Suspense } from 'react';
import { Outlet } from 'react-router-dom';
import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from '../providers/query-client';
import { ThemeProvider } from '../providers/theme-provider';
import { MotionConfigProvider } from '../providers/motion-config';
import AuthBootstrap from '../components/AuthBootstrap';
import Toaster from '@components/Toaster';
import RouteLoader from '@components/RouteLoader';

/**
 * Root layout that wraps all routes with necessary providers.
 * This sits inside RouterProvider and provides:
 * - QueryClient for server state
 * - Theme context for dark/light mode
 * - Motion configuration for animations
 * - Auth bootstrap for session initialization
 * - Global notification system
 */
export function RootLayout() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <MotionConfigProvider>
          <AuthBootstrap>
            <Suspense fallback={<RouteLoader />}>
              <Outlet />
            </Suspense>
            <Toaster />
          </AuthBootstrap>
        </MotionConfigProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default RootLayout;


