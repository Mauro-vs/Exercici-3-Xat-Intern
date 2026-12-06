import { useEffect, useRef, useState } from 'react';
import Logo from './Logo.jsx';

const INITIAL_VALUES = { username: '', password: '' };

// Formulario reutilizado por Login y Register: solo cambian los textos y qué hace al enviar
export default function AuthForm({ title, subtitle, submitLabel, onSubmit, footer }) {
  const [values, setValues] = useState(INITIAL_VALUES);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const usernameRef = useRef(null);

  // Foco automático en el primer campo al montar
  useEffect(() => {
    usernameRef.current?.focus();
  }, []);

  function handleChange(e) {
    const { name, value } = e.target;
    setValues((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await onSubmit(values);
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  }

  return (
    <div className="auth">
      <aside className="auth-brand">
        <Logo size={36} withName />
        <div className="auth-pitch">
          <h2>
            Menos correos.
            <br />
            Más <em>xarrar</em>.
          </h2>
          <p className="auth-definition">
            <span>xarrar</span> v. intr. Parlar, conversar de manera distesa.
          </p>
        </div>
        <p className="auth-features"># general · missatges directes · fitxers · emojis</p>
      </aside>

      <main className="auth-main">
        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          <Logo size={36} />
          <div>
            <h1>{title}</h1>
            <p className="auth-subtitle">{subtitle}</p>
          </div>

          <label className="field">
            <span>Usuario</span>
            <input
              ref={usernameRef}
              name="username"
              value={values.username}
              onChange={handleChange}
              autoComplete="username"
              placeholder="p. ej. laura.ferrer"
              required
            />
          </label>

          <label className="field">
            <span>Contraseña</span>
            <input
              type="password"
              name="password"
              value={values.password}
              onChange={handleChange}
              autoComplete={submitLabel === 'Entrar' ? 'current-password' : 'new-password'}
              placeholder="Mínimo 6 caracteres"
              required
            />
          </label>

          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}

          <button type="submit" className="button button-block" disabled={loading}>
            {loading ? 'Un momento…' : submitLabel}
          </button>

          <p className="auth-footer">{footer}</p>
        </form>
      </main>
    </div>
  );
}
