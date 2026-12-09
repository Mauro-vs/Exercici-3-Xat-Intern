import { createServer } from 'node:http';
import { networkInterfaces } from 'node:os';
import { app } from './app.js';
import { connectDB } from './config/db.js';
import { initSocket } from './socket/index.js';

const PORT = process.env.PORT || 3000;

// IPs de este PC en la red local, para saber qué dirección pasar a los demás
function getLocalIps() {
  return Object.values(networkInterfaces())
    .flat()
    .filter((net) => net?.family === 'IPv4' && !net.internal)
    .map((net) => net.address);
}

// Servidor HTTP compartido: Express atiende las peticiones y Socket.io el tiempo real
const httpServer = createServer(app);
initSocket(httpServer);

try {
  await connectDB(process.env.MONGO_URI);
  // 0.0.0.0 → acepta conexiones de otros equipos de la red, no solo de este PC
  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Servidor en http://localhost:${PORT}`);
    for (const ip of getLocalIps()) console.log(`En la red:   http://${ip}:${PORT}`);
  });
} catch (err) {
  console.error('No se pudo conectar a MongoDB:', err.message);
  process.exit(1);
}
