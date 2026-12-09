import { Server } from 'socket.io';
import { verifyToken } from '../utils/jwt.js';
import { allowedOrigins } from '../config/cors.js';
import { addConnection, removeConnection, getOnlineIds } from './onlineUsers.js';
import { registerChatHandlers, GENERAL_ROOM } from './chat.handlers.js';

export function initSocket(httpServer) {
  const io = new Server(httpServer, {
    cors: { origin: allowedOrigins },
  });

  // Middleware: se ejecuta antes de aceptar la conexión. Sin token válido no entras.
  io.use((socket, next) => {
    try {
      socket.data.user = verifyToken(socket.handshake.auth?.token);
      next();
    } catch {
      next(new Error('No autenticado'));
    }
  });

  io.on('connection', (socket) => {
    const userId = socket.data.user.id;

    // Cada usuario tiene su propia sala con su id → chat privado = emitir a esa sala
    socket.join(userId);
    // Y todos están en la sala del chat general
    socket.join(GENERAL_ROOM);

    if (addConnection(userId)) io.emit('users:online', getOnlineIds());

    registerChatHandlers(io, socket);

    socket.on('disconnect', () => {
      if (removeConnection(userId)) io.emit('users:online', getOnlineIds());
    });
  });

  return io;
}
