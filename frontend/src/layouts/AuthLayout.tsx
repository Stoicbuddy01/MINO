import { Suspense } from 'react';
import { Outlet } from 'react-router-dom';
import { motion } from 'framer-motion';
import RouteLoader from '@components/RouteLoader';

/**
 * Layout for authentication pages (login, signup, OAuth callback).
 * Polished SaaS entry point with Feral UI subtle mesh/grain backgrounds.
 */
export function AuthLayout() {
  return (
    <div className="min-h-screen w-full flex items-center justify-center relative overflow-hidden bg-background">
      {/* Premium Backgrounds */}
      <div className="absolute inset-0 bg-mesh opacity-[0.15] pointer-events-none z-0" />
      <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-background to-background pointer-events-none z-0" />
      <div className="absolute inset-0 grain-overlay pointer-events-none z-0" />

      {/* Floating Orbs */}
      <div className="absolute -top-[20%] -left-[10%] w-[50%] h-[50%] bg-primary/20 blur-[120px] rounded-full pointer-events-none z-0 animate-pulse-slow" />
      <div className="absolute -bottom-[20%] -right-[10%] w-[50%] h-[50%] bg-blue-600/10 blur-[120px] rounded-full pointer-events-none z-0 animate-pulse-slow" />

      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-[420px] px-6 relative z-10"
      >
        {/* Branding */}
        <div className="text-center mb-10 flex flex-col items-center">
          <img src="/mino-logo-v2.png" alt="MINO Logo" className="h-20 w-auto object-contain relative z-10 drop-shadow-xl mb-4" />
          <p className="text-sm text-muted-foreground font-medium">Platform V4 &bull; Core Engine</p>
        </div>

        {/* Auth content container (Glassmorphism) */}
        <div className="bg-surface/60 backdrop-blur-2xl border border-border/60 rounded-3xl shadow-[0_8px_32px_rgba(0,0,0,0.12)] p-8 relative overflow-hidden">
          <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent opacity-50" />

          <Suspense fallback={<div className="h-48 flex items-center justify-center"><RouteLoader /></div>}>
            <Outlet />
          </Suspense>
        </div>

        {/* Footer */}
        <p className="text-xs text-muted-foreground/60 text-center mt-8 font-medium">
          &copy; {new Date().getFullYear()} MINO. Secured Authentication.
        </p>
      </motion.div>
    </div>
  );
}

export default AuthLayout;
