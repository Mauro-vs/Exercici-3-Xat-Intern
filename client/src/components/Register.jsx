import { Link, useNavigate } from 'react-router';
import { useAuth } from '../hooks/useAuth.js';
import AuthForm from './AuthForm.jsx';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  async function handleRegister(credentials) {
    await register(credentials);
    navigate('/', { replace: true });
  }

  return (
    <AuthForm
      title="Crear cuenta"
      submitLabel="Registrarme"
      onSubmit={handleRegister}
      footer={
        <>
          ¿Ya tienes cuenta? <Link to="/login">Inicia sesión</Link>
        </>
      }
    />
  );
}
