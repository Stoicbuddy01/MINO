import { Suspense } from 'react';
import { Outlet } from 'react-router-dom';
import { motion } from 'framer-motion';
import RouteLoader from '@components/RouteLoader';

/**
 * Layout for authentication pages (login, signup, OAuth callback).
 * Minimal, centered design for credential entry.
 */
export function AuthLayout() {
  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-background to-background/80 flex flex-col items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="w-full max-w-md"
      >
        {/* Branding */}
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-foreground">Resume</h1>
          <p className="text-sm text-muted-foreground mt-1">AI-Native Resume Platform</p>
        </div>

        {/* Auth content */}
        <div className="bg-card border border-border rounded-lg shadow-lg p-6">
          <Suspense fallback={<RouteLoader />}>
            <Outlet />
          </Suspense>
        </div>

        {/* Footer */}
        <p className="text-xs text-muted-foreground text-center mt-6">
          © 2025 Resume Platform. All rights reserved.
        </p>
      </motion.div>
    </div>
  );
}

export default AuthLayout;
