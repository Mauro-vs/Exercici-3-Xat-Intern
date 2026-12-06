import { apiFetch } from './client.js';

export const getConversation = (userId, token) =>
  apiFetch(`/api/messages/${userId}`, { token });
