import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { adminRoute } from '../utils/adminRouting';
import { LoadingSpinner } from './LoadingSpinner';

export default function ProtectedRoute({ children }) {
  const { admin, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-steel-50">
        <LoadingSpinner label="Verifying administrator session..." />
      </div>
    );
  }

  if (!admin) {
    return <Navigate to={adminRoute('login')} state={{ from: location }} replace />;
  }

  return children;
}
