import { createBrowserRouter } from 'react-router-dom';
import type { RouteObject } from 'react-router-dom';
import { RootLayout } from '@/app/layouts/RootLayout';
import { ProtectedRoute } from '@/routes/ProtectedRoute';
import { AuthLayout } from '@layouts/AuthLayout';

import LoginPage from '@pages/auth/login';
import PlatformLayout from '@/platform/layout/PlatformLayout';
import { PlatformDashboard } from '@/platform/dashboard/PlatformDashboard';
import { JobsHomePage } from '@/platform/jobs/pages/JobsHomePage';
import { JobDetailPage } from '@/platform/jobs/pages/JobDetailPage';
import { ApplicationTrackerPage } from '@/platform/applications/pages/ApplicationTrackerPage';
import { CandidateProfilePage } from '@/platform/profile/pages/CandidateProfilePage';
import { LandingPage } from '@/pages/public/LandingPage';

// A minimal generic not found component just in case
const NotFound = () => (
  <div className="flex h-screen w-full items-center justify-center bg-background text-foreground flex-col gap-4">
    <h1 className="text-4xl font-extrabold tracking-tight">404</h1>
    <p className="text-muted-foreground">This page does not exist or has been removed.</p>
    <a href="/dashboard" className="px-4 py-2 bg-primary text-primary-foreground rounded-xl font-bold mt-4">Go to Dashboard</a>
  </div>
);

const publicRoutes: RouteObject[] = [
  {
    path: '/',
    element: <LandingPage />,
  },
  {
    element: <AuthLayout />,
    children: [
      {
        path: '/login',
        element: <LoginPage />,
      },
      {
        path: '/auth/login',
        element: <LoginPage />,
      },
      {
        path: '/signup',
        element: <LoginPage />,
      },
      {
        path: '/auth/signup',
        element: <LoginPage />,
      },
    ],
  },
];

const protectedRoutes: RouteObject[] = [
  {
    path: '/dashboard',
    element: (
      <ProtectedRoute>
        <PlatformLayout />
      </ProtectedRoute>
    ),
    children: [
      {
        index: true,
        element: <PlatformDashboard />,
      },
    ],
  },
  {
    path: '/jobs',
    element: (
      <ProtectedRoute>
        <PlatformLayout />
      </ProtectedRoute>
    ),
    children: [
      {
        index: true,
        element: <JobsHomePage />,
      },
      {
        path: ':id',
        element: <JobDetailPage />,
      },
    ],
  },
  {
    path: '/applications',
    element: (
      <ProtectedRoute>
        <PlatformLayout />
      </ProtectedRoute>
    ),
    children: [
      {
        index: true,
        element: <ApplicationTrackerPage />,
      },
      // Assuming application details might be loaded as a sub-route or drawer, but we map it just in case
      {
        path: ':id',
        element: <ApplicationTrackerPage />,
      }
    ],
  },
  {
    path: '/profile',
    element: (
      <ProtectedRoute>
        <PlatformLayout />
      </ProtectedRoute>
    ),
    children: [
      {
        index: true,
        element: <CandidateProfilePage />,
      },
    ],
  },
  {
    path: '/resumes',
    element: (
      <ProtectedRoute>
        <PlatformLayout />
      </ProtectedRoute>
    ),
    children: [
      {
        index: true,
        lazy: async () => {
          const { default: ResumeList } = await import('@pages/resumes/ResumeList');
          return { Component: ResumeList };
        },
      },
      {
        path: ':id',
        lazy: async () => {
          const { default: ResumeEditor } = await import('@pages/resumes/ResumeEditor');
          return { Component: ResumeEditor };
        },
      },
    ],
  },
];

const routes: RouteObject[] = [
  {
    element: <RootLayout />,
    children: [...publicRoutes, ...protectedRoutes],
  },
  {
    path: '*',
    element: <NotFound />,
  },
];

export const router = createBrowserRouter(routes);
