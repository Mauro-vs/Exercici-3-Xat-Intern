import { apiFetch } from './client.js';

export function uploadFile(file, token) {
  const formData = new FormData();
  formData.append('file', file); // "file" = el nombre que espera multer en el backend
  return apiFetch('/api/uploads', { method: 'POST', body: formData, token });
}
