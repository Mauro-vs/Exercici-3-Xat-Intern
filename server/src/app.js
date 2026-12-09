import express from 'express';
import cors from 'cors';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { allowedOrigins } from './config/cors.js';
import authRoutes from './routes/auth.routes.js';
import userRoutes from './routes/users.routes.js';
import messageRoutes from './routes/messages.routes.js';
import adminRoutes from './routes/admin.routes.js';
import uploadRoutes from './routes/uploads.routes.js';

export const app = express();

// La web compilada (npm run build en client/) → client/dist
const CLIENT_DIST = fileURLToPath(new URL('../../client/dist', import.meta.url));
const CLIENT_INDEX = path.join(CLIENT_DIST, 'index.html');

app.use(cors({ origin: allowedOrigins }));
app.use(express.json());

// ---------- API ----------
app.get('/api/health', (_req, res) => res.json({ ok: true }));
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/uploads', uploadRoutes);

// Ruta /api que no existe → 404 en JSON
app.use('/api', (_req, res) => res.status(404).json({ message: 'Ruta no encontrada' }));

// ---------- Web (React) ----------
if (existsSync(CLIENT_INDEX)) {
  // Archivos de la web: JS, CSS, favicon…
  app.use(express.static(CLIENT_DIST));

  // Cualquier otra ruta (/admin, /login…) devuelve index.html y React Router decide qué pintar
  app.use((req, res, next) => {
    if (req.method !== 'GET') return next();
    res.sendFile(CLIENT_INDEX);
  });
} else {
  app.get('/', (_req, res) =>
    res.send('API funcionando. Para servir la web, compílala con "npm run build" en client/.')
  );
}

// 404 para lo demás
app.use((_req, res) => res.status(404).json({ message: 'Ruta no encontrada' }));

// Express 5 manda aquí los errores de los controladores async
app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ message: 'Error interno del servidor' });
});
