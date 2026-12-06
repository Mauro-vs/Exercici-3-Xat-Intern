import path from 'node:path';
import { IMAGE_NAME_RE, STORED_NAME_RE, UPLOADS_DIR, UPLOADS_URL } from '../utils/uploads.js';

// POST /api/uploads → devuelve los datos del adjunto para mandarlo después por socket
export function uploadFile(req, res) {
  const { filename, originalname, size, mimetype } = req.file;

  res.status(201).json({
    attachment: {
      url: `${UPLOADS_URL}/${filename}`,
      name: originalname,
      size,
      mimeType: mimetype,
    },
  });
}

// GET /api/uploads/:file → imágenes se muestran; el resto se descarga con su nombre original
export function serveFile(req, res) {
  const { file } = req.params;
  if (!STORED_NAME_RE.test(file)) return res.status(404).end();

  const fullPath = path.join(UPLOADS_DIR, file);
  const onError = (err) => {
    if (err && !res.headersSent) res.status(404).end();
  };

  // Impide que el navegador "adivine" otro tipo de archivo distinto al declarado
  res.set('X-Content-Type-Options', 'nosniff');

  if (IMAGE_NAME_RE.test(file)) return res.sendFile(fullPath, onError);

  const downloadName = typeof req.query.name === 'string' ? req.query.name.slice(0, 200) : file;
  res.download(fullPath, downloadName, onError);
}
