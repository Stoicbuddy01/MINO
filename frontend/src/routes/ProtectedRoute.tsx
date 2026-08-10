import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@hooks/useAuth';
import RouteLoader from '@components/RouteLoader';

interface ProtectedRouteProps {
  children: React.ReactNode;
}

/**
 * Route guard that ensures user is authenticated.
 * Redirects to /auth/login if not authenticated.
 * Shows loading spinner during auth bootstrap.
 */
export function ProtectedRoute({ children }: ProtectedRouteProps) {
  const { isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  // Show loading while bootstrapping auth state
  if (isLoading) {
    return <RouteLoader />;
  }

  // Not authenticated - redirect to login, preserve intended location
  if (!isAuthenticated) {
    return <Navigate to="/auth/login" state={{ from: location }} replace />;
  }

  // Authenticated - render route
  return <>{children}</>;
}

export default ProtectedRoute;
