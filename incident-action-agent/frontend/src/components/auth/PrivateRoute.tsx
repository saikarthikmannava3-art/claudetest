import { Navigate, useLocation } from 'react-router-dom';
import { useAppStore } from '../../store/appStore';
import { LoadingSpinner } from '../common/LoadingSpinner';

interface PrivateRouteProps {
  children: React.ReactNode;
}

export const PrivateRoute = ({ children }: PrivateRouteProps) => {
  const { user } = useAppStore();
  const location = useLocation();

  // Check if user is authenticated
  const isAuthenticated = !!user;

  // Show loading spinner while checking auth (optional)
  // This prevents flash of login page if user is already authenticated
  if (isAuthenticated === undefined) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  // Redirect to login if not authenticated
  if (!isAuthenticated) {
    // Save the location they were trying to access
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // User is authenticated, render the protected component
  return <>{children}</>;
};
