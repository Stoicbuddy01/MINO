import { useEffect, useState } from 'react';
import { useAuth } from '@hooks/useAuth';
import RouteLoader from '@components/RouteLoader';

interface AuthBootstrapProps {
  children: React.ReactNode;
}

/**
 * Manages auth session bootstrap on app startup.
 * Fetches current user session before rendering routes.
 * Shows loading spinner while bootstrapping.
 */
export function AuthBootstrap({ children }: AuthBootstrapProps) {
  const { bootstrap, isLoading } = useAuth();
  const [isBootstrapped, setIsBootstrapped] = useState(false);

  useEffect(() => {
    const initializeAuth = async () => {
      await bootstrap();
      setIsBootstrapped(true);
    };

    initializeAuth();
  }, [bootstrap]);

  // Show loading spinner during bootstrap
  if (!isBootstrapped || isLoading) {
    return <RouteLoader />;
  }

  return <>{children}</>;
}

export default AuthBootstrap;
