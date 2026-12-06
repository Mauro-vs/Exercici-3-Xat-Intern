import { isValidObjectId } from 'mongoose';
import { Message } from '../models/Message.js';

const HISTORY_LIMIT = 200;

// Coge los últimos N mensajes del filtro, ordenados del más antiguo al más nuevo
async function findLatest(filter) {
  const messages = await Message.find(filter).sort({ createdAt: -1 }).limit(HISTORY_LIMIT);
  return messages.reverse();
}

// GET /api/messages/general
export async function getGeneralMessages(_req, res) {
  res.json({ messages: await findLatest({ to: null }) });
}

// GET /api/messages/:userId → historial privado entre yo y :userId
export async function getConversation(req, res) {
  const myId = req.user.id;
  const { userId } = req.params;

  if (!isValidObjectId(userId)) {
    return res.status(400).json({ message: 'Id de usuario no válido' });
  }

  const messages = await findLatest({
    $or: [
      { from: myId, to: userId },
      { from: userId, to: myId },
    ],
  });

  res.json({ messages });
}
