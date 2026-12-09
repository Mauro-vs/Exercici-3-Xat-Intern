import { createServer } from 'node:http';
import { networkInterfaces } from 'node:os';
import { app } from './app.js';
import { connectDB } from './config/db.js';
import { initSocket } from './socket/index.js';

const PORT = process.env.PORT || 3000;

// Adaptadores virtuales (VirtualBox, VMware, WSL, Docker…): sus IPs no son accesibles desde otros PCs
const VIRTUAL_ADAPTER = /virtualbox|vmware|vethernet|hyper-v|wsl|docker|vbox|loopback/i;

// IPs de este PC en la red local, con el nombre del adaptador para saber cuál pasar a los demás
function getLocalIps() {
  return Object.entries(networkInterfaces()).flatMap(([name, nets]) =>
    (nets ?? [])
      .filter((net) => net.family === 'IPv4' && !net.internal)
      .map((net) => ({ name, address: net.address, virtual: VIRTUAL_ADAPTER.test(name) }))
  );
}

// Servidor HTTP compartido: Express atiende las peticiones y Socket.io el tiempo real
const httpServer = createServer(app);
initSocket(httpServer);

try {
  await connectDB(process.env.MONGO_URI);
  // 0.0.0.0 → acepta conexiones de otros equipos de la red, no solo de este PC
  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Servidor en http://localhost:${PORT}`);
    const ips = getLocalIps();
    for (const { name, address } of ips.filter((ip) => !ip.virtual)) {
      console.log(`En la red:   http://${address}:${PORT}   ← pasa esta (${name})`);
    }
    for (const { name, address } of ips.filter((ip) => ip.virtual)) {
      console.log(`             http://${address}:${PORT}   ✗ virtual, no sirve para otros PCs (${name})`);
    }
  });
} catch (err) {
  console.error('No se pudo conectar a MongoDB:', err.message);
  process.exit(1);
}
