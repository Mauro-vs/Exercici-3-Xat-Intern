import { apiFetch } from './client.js';

export const getUsers = (token) => apiFetch('/api/users', { token });
