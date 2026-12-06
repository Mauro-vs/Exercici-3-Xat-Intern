import { Navigate, Outlet } from 'react-router';
import { useAuth } from '../hooks/useAuth.js';

// Login y Register: si ya hay sesión no tiene sentido verlos
export function PublicOnlyRoute() {
  const { isAuthenticated, checking } = useAuth();

  if (checking) return <p className="loading">Cargando…</p>;
  if (isAuthenticated) return <Navigate to="/" replace />;

  return <Outlet />;
}
