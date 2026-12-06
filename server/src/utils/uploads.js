import { existsSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

// server/uploads (independiente de desde dónde se lance node)
export const UPLOADS_DIR = fileURLToPath(new URL('../../uploads', import.meta.url));
mkdirSync(UPLOADS_DIR, { recursive: true });

export const UPLOADS_URL = '/api/uploads';
export const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB

// Lista blanca: tipo MIME → extensión con la que se guarda.
// Sin SVG ni HTML: se podrían usar para meter JavaScript (XSS).
export const ALLOWED_TYPES = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/gif': 'gif',
  'image/webp': 'webp',
  'application/pdf': 'pdf',
  'text/plain': 'txt',
  'application/zip': 'zip',
  'application/x-zip-compressed': 'zip',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'docx',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': 'xlsx',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation': 'pptx',
};

// Nombre guardado en disco: <uuid>.<ext>
export const STORED_NAME_RE = /^[0-9a-f-]{36}\.(jpg|png|gif|webp|pdf|txt|zip|docx|xlsx|pptx)$/;
export const IMAGE_NAME_RE = /\.(jpg|png|gif|webp)$/;

// Valida el adjunto que llega por socket: tiene que ser un archivo subido de verdad
export function parseAttachment(raw) {
  if (!raw || typeof raw !== 'object') return null;

  const { url, name, size, mimeType } = raw;
  if (typeof url !== 'string' || !url.startsWith(`${UPLOADS_URL}/`)) return null;

  const storedName = url.slice(UPLOADS_URL.length + 1);
  if (!STORED_NAME_RE.test(storedName)) return null;
  if (!existsSync(path.join(UPLOADS_DIR, storedName))) return null;
  if (!(mimeType in ALLOWED_TYPES)) return null;

  return {
    url,
    name: typeof name === 'string' && name.trim() ? name.trim().slice(0, 200) : storedName,
    size: Number.isFinite(size) ? size : 0,
    mimeType,
  };
}
