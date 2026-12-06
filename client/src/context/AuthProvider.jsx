import { useCallback, useEffect, useMemo, useState } from 'react';
import { AuthContext } from './AuthContext.js';
import { getMe, loginRequest, registerRequest } from '../api/auth.js';
import { storage } from '../utils/storage.js';

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => storage.getToken());
  const [user, setUser] = useState(null);
  // Si hay token guardado, primero hay que comprobar que sigue siendo válido
  const [checking, setChecking] = useState(() => Boolean(storage.getToken()));

  // Al cargar la app: valida el token de localStorage contra el backend
  useEffect(() => {
    const stored = storage.getToken();
    if (!stored) return;

    let cancelled = false;
    getMe(stored)
      .then(({ user }) => {
        if (!cancelled) setUser(user);
      })
      .catch(() => {
        if (cancelled) return;
        storage.removeToken();
        setToken(null);
      })
      .finally(() => {
        if (!cancelled) setChecking(false);
      });

    // Cleanup: si el componente se desmonta antes de responder, ignoramos la respuesta
    return () => {
      cancelled = true;
    };
  }, []);

  const saveSession = useCallback(({ token, user }) => {
    storage.setToken(token);
    setToken(token);
    setUser(user);
  }, []);

  const login = useCallback(
    async (credentials) => saveSession(await loginRequest(credentials)),
    [saveSession]
  );

  const register = useCallback(
    async (credentials) => saveSession(await registerRequest(credentials)),
    [saveSession]
  );

  const logout = useCallback(() => {
    storage.removeToken();
    setToken(null);
    setUser(null);
  }, []);

  // useMemo: el objeto solo cambia si cambia algo, así no re-renderiza a todos los consumidores
  const value = useMemo(
    () => ({
      user,
      token,
      checking,
      isAuthenticated: Boolean(user && token),
      login,
      register,
      logout,
    }),
    [user, token, checking, login, register, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
