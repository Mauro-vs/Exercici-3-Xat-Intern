import { apiFetch } from './client.js';

export const getConversation = (userId, token) =>
  apiFetch(`/api/messages/${userId}`, { token });

export const getGeneralMessages = (token) => apiFetch('/api/messages/general', { token });
