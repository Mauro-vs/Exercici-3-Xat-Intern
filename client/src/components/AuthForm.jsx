import { useEffect, useRef, useState } from 'react';

const INITIAL_VALUES = { username: '', password: '' };

// Formulario reutilizado por Login y Register: solo cambian los textos y qué hace al enviar
export default function AuthForm({ title, submitLabel, onSubmit, footer }) {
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
    <div className="auth-page">
      <form className="auth-card" onSubmit={handleSubmit}>
        <h1>{title}</h1>

        <label>
          Usuario
          <input
            ref={usernameRef}
            name="username"
            value={values.username}
            onChange={handleChange}
            autoComplete="username"
            required
          />
        </label>

        <label>
          Contraseña
          <input
            type="password"
            name="password"
            value={values.password}
            onChange={handleChange}
            autoComplete={submitLabel === 'Entrar' ? 'current-password' : 'new-password'}
            required
          />
        </label>

        {error && <p className="form-error">{error}</p>}

        <button type="submit" disabled={loading}>
          {loading ? 'Enviando…' : submitLabel}
        </button>

        <p className="auth-footer">{footer}</p>
      </form>
    </div>
  );
}
