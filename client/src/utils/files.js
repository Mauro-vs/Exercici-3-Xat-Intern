const API_URL = import.meta.env.VITE_API_URL;

export const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB, igual que en el backend

// Misma lista blanca que el backend (allí está la validación de verdad)
export const ALLOWED_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/gif',
  'image/webp',
  'application/pdf',
  'text/plain',
  'application/zip',
  'application/x-zip-compressed',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
];

// Para el atributo accept del <input type="file">
export const ACCEPTED_FILES = ALLOWED_MIME_TYPES.join(',');

export const isImage = (attachment) => attachment.mimeType.startsWith('image/');

export const fileUrl = (attachment) => `${API_URL}${attachment.url}`;

// ?name= hace que se descargue con su nombre original y no con el uuid
export const downloadUrl = (attachment) =>
  `${fileUrl(attachment)}?name=${encodeURIComponent(attachment.name)}`;
