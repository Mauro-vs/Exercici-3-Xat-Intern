import { apiFetch } from './client.js';

export const loginRequest = (credentials) =>
  apiFetch('/api/auth/login', { method: 'POST', body: credentials });

export const registerRequest = (credentials) =>
  apiFetch('/api/auth/register', { method: 'POST', body: credentials });

export const getMe = (token) => apiFetch('/api/auth/me', { token });
