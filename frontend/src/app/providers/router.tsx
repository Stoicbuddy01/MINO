import type { RouteObject } from 'react-router-dom';
import { createBrowserRouter } from 'react-router-dom';
import RootLayout from '../layouts/RootLayout';
import ProtectedRoute from '@routes/ProtectedRoute';
import AuthLayout from '@layouts/AuthLayout';
import NotFound from '@pages/not-found';
import RootRedirect from '@routes/RootRedirect';
import PlatformLayout from '../../platform/layout/PlatformLayout';
import { PlatformDashboard } from '../../platform/dashboard/PlatformDashboard';
import OnboardingGate from '../../routes/OnboardingGate';
import OnboardingWizardPage from '../../platform/onboarding/OnboardingWizardPage';
import JobsHomePage from '../../platform/jobs/pages/JobsHomePage';
import JobDetailPage from '../../platform/jobs/pages/JobDetailPage';
import CompanyDetailPage from '../../platform/jobs/pages/CompanyDetailPage';
import RoleDetailPage from '../../platform/jobs/pages/RoleDetailPage';
import AutoApplyDashboardPage from '../../platform/auto-apply/pages/AutoApplyDashboardPage';

import AICoachPage from '../../platform/ai-coach/pages/AICoachPage';
import OACatalogPage from '../../platform/oa-platform/pages/OACatalogPage';
import OAPlayerPage from '../../platform/oa-platform/pages/OAPlayerPage';
import OAResultPage from '../../platform/oa-platform/pages/OAResultPage';
import RecruiterDashboardPage from '../../platform/recruiter/pages/RecruiterDashboardPage';
import RecruiterPipelinePage from '../../platform/recruiter/pages/RecruiterPipelinePage';
import CreateJobPage from '../../platform/recruiter/pages/CreateJobPage';
import AdminDashboardPage from '../../platform/admin/pages/AdminDashboardPage';
import FeatureFlagsPage from '../../platform/admin/pages/FeatureFlagsPage';
import AIOperationsPage from '../../platform/admin/pages/AIOperationsPage';
import JobIngestionDashboardPage from '../../platform/admin/pages/JobIngestionDashboardPage';
import ApplicationTrackerPage from '../../platform/applications/pages/ApplicationTrackerPage';
import CandidateProfilePage from '../../platform/profile/pages/CandidateProfilePage';
import NotificationsPage from '../../platform/notifications/pages/NotificationsPage';

// Platform Hub imports
import LearningPlatformPage from '../../platform/pages/LearningPlatformPage';
import InterviewIntelligencePage from '../../platform/pages/InterviewIntelligencePage';
import CareerCopilotHubPage from '../../platform/pages/CareerCopilotHubPage';
import CompanyIntelligencePage from '../../platform/pages/CompanyIntelligencePage';
import OfferIntelligencePage from '../../platform/pages/OfferIntelligencePage';

const publicRoutes: RouteObject[] = [
  {
    path: '/',
    element: <RootRedirect />,
  },
  {
    path: '/auth',
    element: <AuthLayout />,
    children: [
      {
        path: 'login',
        lazy: async () => {
          const { default: LoginPage } = await import('@pages/auth/login');
          return { Component: LoginPage };
        },
      },
      {
        path: 'callback',
        lazy: async () => {
          return {
            Component: () => <div>Authenticating...</div>,
          };
        },
      },
    ],
  },
];

const protectedRoutes: RouteObject[] = [
  {
    path: '/onboarding',
    element: (
      <ProtectedRoute>
        <OnboardingWizardPage />
      </ProtectedRoute>
    ),
  },
  {
    path: '/dashboard',
    element: (
      <ProtectedRoute>
        <OnboardingGate>
          <PlatformLayout />
        </OnboardingGate>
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
    path: '/company/:id',
    element: (
      <ProtectedRoute>
        <PlatformLayout />
      </ProtectedRoute>
    ),
    children: [
      {
        index: true,
        element: <CompanyDetailPage />,
      },
    ],
  },
  {
    path: '/role/:id',
    element: (
      <ProtectedRoute>
        <PlatformLayout />
      </ProtectedRoute>
    ),
    children: [
      {
        index: true,
        element: <RoleDetailPage />,
      },
    ],
  },
  {
    path: '/auto-apply',
    element: (
      <ProtectedRoute>
        <PlatformLayout />
      </ProtectedRoute>
    ),
    children: [
      {
        index: true,
        element: <AutoApplyDashboardPage />,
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
    path: '/notifications',
    element: (
      <ProtectedRoute>
        <PlatformLayout />
      </ProtectedRoute>
    ),
    children: [
      {
        index: true,
        element: <NotificationsPage />,
      },
    ],
  },
  {
    path: '/ai-coach',
    element: (
      <ProtectedRoute>
        <PlatformLayout />
      </ProtectedRoute>
    ),
    children: [
      {
        index: true,
        element: <AICoachPage />,
      },
    ],
  },
  {
    path: '/oa-platform',
    element: (
      <ProtectedRoute>
        <PlatformLayout />
      </ProtectedRoute>
    ),
    children: [
      {
        index: true,
        element: <OACatalogPage />,
      },
      {
        path: 'player/:id',
        element: <OAPlayerPage />,
      },
      {
        path: 'results/:id',
        element: <OAResultPage />,
      },
    ],
  },
  {
    path: '/recruiter',
    element: (
      <ProtectedRoute>
        <PlatformLayout />
      </ProtectedRoute>
    ),
    children: [
      {
        index: true,
        element: <RecruiterDashboardPage />,
      },
      {
        path: 'pipeline/:jobId',
        element: <RecruiterPipelinePage />,
      },
      {
        path: 'jobs/create',
        element: <CreateJobPage />,
      },
    ],
  },
  {
    path: '/admin',
    element: (
      <ProtectedRoute>
        <PlatformLayout />
      </ProtectedRoute>
    ),
    children: [
      {
        index: true,
        element: <AdminDashboardPage />,
      },
      {
        path: 'feature-flags',
        element: <FeatureFlagsPage />,
      },
      {
        path: 'ai-ops',
        element: <AIOperationsPage />,
      },
      {
        path: 'job-ingestion',
        element: <JobIngestionDashboardPage />,
      },
    ],
  },

  // ═══════════════════════════════════════════════════════════════
  // Core Platform Hub Routes
  // ═══════════════════════════════════════════════════════════════
  {
    path: '/learning',
    element: (
      <ProtectedRoute>
        <PlatformLayout />
      </ProtectedRoute>
    ),
    children: [
      {
        index: true,
        element: <LearningPlatformPage />,
      },
    ],
  },
  {
    path: '/interview-intelligence',
    element: (
      <ProtectedRoute>
        <PlatformLayout />
      </ProtectedRoute>
    ),
    children: [
      {
        index: true,
        element: <InterviewIntelligencePage />,
      },
    ],
  },
  {
    path: '/copilot',
    element: (
      <ProtectedRoute>
        <PlatformLayout />
      </ProtectedRoute>
    ),
    children: [
      {
        index: true,
        element: <CareerCopilotHubPage />,
      },
    ],
  },
  {
    path: '/company-intelligence',
    element: (
      <ProtectedRoute>
        <PlatformLayout />
      </ProtectedRoute>
    ),
    children: [
      {
        index: true,
        element: <CompanyIntelligencePage />,
      },
    ],
  },
  {
    path: '/offers',
    element: (
      <ProtectedRoute>
        <PlatformLayout />
      </ProtectedRoute>
    ),
    children: [
      {
        index: true,
        element: <OfferIntelligencePage />,
      },
    ],
  },

  // ═══════════════════════════════════════════════════════════════
  // Legacy & Utility Routes
  // ═══════════════════════════════════════════════════════════════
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
  {
    path: '/career-gap',
    element: (
      <ProtectedRoute>
        <PlatformLayout />
      </ProtectedRoute>
    ),
    children: [
      {
        index: true,
        lazy: async () => {
          const { default: CareerGapAnalyzer } = await import('@pages/career-gap/CareerGapAnalyzer');
          return { Component: CareerGapAnalyzer };
        },
      },
    ],
  },
  {
    path: '/interview-prep',
    element: (
      <ProtectedRoute>
        <PlatformLayout />
      </ProtectedRoute>
    ),
    children: [
      {
        index: true,
        lazy: async () => {
          const { default: InterviewPrep } = await import('@pages/interview-prep/InterviewPrep');
          return { Component: InterviewPrep };
        },
      },
    ],
  },
  {
    path: '/dsa-prep',
    element: (
      <ProtectedRoute>
        <PlatformLayout />
      </ProtectedRoute>
    ),
    children: [
      {
        index: true,
        lazy: async () => {
          const { default: DSAPrep } = await import('@pages/dsa-prep/DSAPrep');
          return { Component: DSAPrep };
        },
      },
    ],
  },
  {
    path: '/intelligence',
    element: (
      <ProtectedRoute>
        <PlatformLayout />
      </ProtectedRoute>
    ),
    children: [
      {
        index: true,
        element: <LearningPlatformPage />,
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
