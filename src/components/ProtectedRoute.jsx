import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { EmptyState, Loading } from './Status';

// UI guard only: the API enforces the same rules on the server.
export default function ProtectedRoute({ adminOnly = false }) {
  const { user, loading, isAdmin } = useAuth();
  const location = useLocation();

  if (loading) return <Loading variant="spinner" />;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  if (adminOnly && !isAdmin) {
    return <EmptyState title="Admin access required" icon={ShieldAlert}>Your account cannot open this page.</EmptyState>;
  }
  return <Outlet />;
}
