import { isValidObjectId } from 'mongoose';
import { Message } from '../models/Message.js';

const HISTORY_LIMIT = 200;

// Historial entre yo y :userId, del más antiguo al más nuevo
export async function getConversation(req, res) {
  const myId = req.user.id;
  const { userId } = req.params;

  if (!isValidObjectId(userId)) {
    return res.status(400).json({ message: 'Id de usuario no válido' });
  }

  // Cogemos los últimos N (orden descendente) y luego les damos la vuelta
  const messages = await Message.find({
    $or: [
      { from: myId, to: userId },
      { from: userId, to: myId },
    ],
  })
    .sort({ createdAt: -1 })
    .limit(HISTORY_LIMIT);

  res.json({ messages: messages.reverse() });
}
