import React, { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { api } from '@services/api';
import { useAuth } from '@hooks/useAuth';

interface OnboardingGateProps {
  children: React.ReactNode;
}

export const OnboardingGate: React.FC<OnboardingGateProps> = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const [isOnboarded, setIsOnboarded] = useState<boolean | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const checkStatus = async () => {
      try {
        if (!isAuthenticated) {
          setIsOnboarded(false);
          return;
        }

        const res = await api.get('/onboarding/status');
        setIsOnboarded(Boolean(res.data?.data?.isOnboarded));
      } catch {
        setIsOnboarded(false);
      } finally {
        setIsLoading(false);
      }
    };

    checkStatus();
  }, [isAuthenticated]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-slate-400 text-xs font-mono">
        Verifying candidate onboarding gate...
      </div>
    );
  }

  if (isOnboarded === false) {
    return <Navigate to="/onboarding" replace />;
  }

  return <>{children}</>;
};

export default OnboardingGate;
