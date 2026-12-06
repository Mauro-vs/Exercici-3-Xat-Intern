import { isValidObjectId } from 'mongoose';
import { Message } from '../models/Message.js';
import { User } from '../models/User.js';
import { getOnlineIds } from './onlineUsers.js';

const MAX_LENGTH = 2000;

// Los callbacks de ack son opcionales: si el cliente no manda, usamos uno vacío
const toAck = (ack) => (typeof ack === 'function' ? ack : () => {});

export function registerChatHandlers(io, socket) {
  const myId = socket.data.user.id;

  // El cliente pide la lista de conectados al arrancar
  socket.on('users:online', (ack) => toAck(ack)(getOnlineIds()));

  // Enviar un mensaje privado
  socket.on('message:send', async (payload, ack) => {
    const reply = toAck(ack);
    const to = payload?.to;
    const text = payload?.text?.trim();

    if (!text) return reply({ ok: false, error: 'El mensaje está vacío' });
    if (text.length > MAX_LENGTH) return reply({ ok: false, error: 'Mensaje demasiado largo' });
    if (!isValidObjectId(to) || to === myId) {
      return reply({ ok: false, error: 'Destinatario no válido' });
    }

    try {
      if (!(await User.exists({ _id: to }))) {
        return reply({ ok: false, error: 'Ese usuario no existe' });
      }

      const message = await Message.create({ from: myId, to, text });

      // A la sala del receptor y a la mía (así también llega a mis otras pestañas)
      io.to([to, myId]).emit('message:new', message.toJSON());
      reply({ ok: true });
    } catch (err) {
      console.error(err);
      reply({ ok: false, error: 'No se pudo enviar el mensaje' });
    }
  });

  // He leído los mensajes que me ha mandado "from"
  socket.on('messages:seen', async (payload) => {
    const from = payload?.from;
    if (!isValidObjectId(from)) return;

    try {
      const { modifiedCount } = await Message.updateMany(
        { from, to: myId, seen: false },
        { $set: { seen: true } }
      );
      // Avisamos al autor para que pinte el doble check
      if (modifiedCount > 0) io.to(from).emit('messages:seen', { by: myId });
    } catch (err) {
      console.error(err);
    }
  });
}
