import { createServer } from 'node:http';
import { app } from './app.js';
import { connectDB } from './config/db.js';
import { initSocket } from './socket/index.js';

const PORT = process.env.PORT || 3000;

// Servidor HTTP compartido: Express atiende las peticiones y Socket.io el tiempo real
const httpServer = createServer(app);
initSocket(httpServer);

try {
  await connectDB(process.env.MONGO_URI);
  httpServer.listen(PORT, () => console.log(`Servidor en http://localhost:${PORT}`));
} catch (err) {
  console.error('No se pudo conectar a MongoDB:', err.message);
  process.exit(1);
}
