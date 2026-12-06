import { Link, useLocation, useNavigate } from 'react-router';
import { useAuth } from '../hooks/useAuth.js';
import AuthForm from './AuthForm.jsx';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/';

  async function handleLogin(credentials) {
    await login(credentials);
    navigate(from, { replace: true });
  }

  return (
    <AuthForm
      title="Hola de nuevo"
      subtitle="Entra para seguir la conversación."
      submitLabel="Entrar"
      onSubmit={handleLogin}
      footer={
        <>
          ¿No tienes cuenta? <Link to="/register">Regístrate</Link>
        </>
      }
    />
  );
}
