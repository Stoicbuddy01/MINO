import { Navigate } from 'react-router-dom';
import { useAuth } from '@hooks/useAuth';
import RouteLoader from '@components/RouteLoader';

export function RootRedirect() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return <RouteLoader />;
  }

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }


  return <Navigate to="/auth/login" replace />;
}

export default RootRedirect;
