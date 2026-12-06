import multer from 'multer';
import { randomUUID } from 'node:crypto';
import { ALLOWED_TYPES, MAX_FILE_SIZE, UPLOADS_DIR } from '../utils/uploads.js';

const storage = multer.diskStorage({
  destination: UPLOADS_DIR,
  // Nunca usamos el nombre del usuario para guardar: uuid + extensión según el tipo real permitido
  filename: (_req, file, cb) => cb(null, `${randomUUID()}.${ALLOWED_TYPES[file.mimetype]}`),
});

const upload = multer({
  storage,
  limits: { fileSize: MAX_FILE_SIZE, files: 1 },
  defParamCharset: 'utf8', // para que los nombres con tildes lleguen bien
  fileFilter: (_req, file, cb) => cb(null, file.mimetype in ALLOWED_TYPES),
});

// Envuelve multer para devolver errores en JSON y en castellano
export function uploadSingleFile(req, res, next) {
  upload.single('file')(req, res, (err) => {
    if (err?.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ message: 'El archivo supera los 10 MB' });
    }
    if (err) return next(err);
    if (!req.file) {
      return res.status(400).json({ message: 'No se ha enviado archivo o el tipo no está permitido' });
    }
    next();
  });
}
