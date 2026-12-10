import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { PageLoader } from '../ui';

/**
 * Hides organizer screens from logged-out users. This is only UX: the real
 * protection is requireOrg on every API route.
 */
export function RequireAuth({ children }) {
  const { org, loading } = useAuth();
  const location = useLocation();
  if (loading) return <PageLoader />;
  if (!org) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  return children;
}

export function GuestOnly({ children }) {
  const { org, loading } = useAuth();
  if (loading) return <PageLoader />;
  if (org) return <Navigate to="/dashboard" replace />;
  return children;
}
