import { apiFetch } from './client.js';

export const getAdminStats = (token) => apiFetch('/api/admin/stats', { token });

export const getAdminUsers = (token) => apiFetch('/api/admin/users', { token });

export const updateUserRole = (userId, role, token) =>
  apiFetch(`/api/admin/users/${userId}/role`, { method: 'PATCH', body: { role }, token });
