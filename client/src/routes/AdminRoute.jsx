import { Navigate, Outlet } from 'react-router';
import { useAuth } from '../hooks/useAuth.js';

// Va DENTRO de ProtectedRoute, así que aquí ya sabemos que hay sesión.
// Ojo: esto solo oculta la pantalla; la seguridad de verdad está en el backend (requireAdmin).
export function AdminRoute() {
  const { user } = useAuth();

  if (user.role !== 'admin') return <Navigate to="/" replace />;

  return <Outlet />;
}
