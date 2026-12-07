import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { ROLE_HOME } from '../../constants/roles';
import Loading from '../common/Loading';

export default function RequireRole({ roles, children }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  const requestedTarget = `${location.pathname}${location.search}${location.hash}`;
  if (loading) return <main className="container page-space"><Loading text="Đang kiểm tra quyền truy cập..." /></main>;
  if (!user) return <Navigate to="/login" replace state={{ from: requestedTarget }} />;
  if (!roles.includes(user.role)) return <Navigate to={ROLE_HOME[user.role] || '/'} replace />;
  return children;
}
