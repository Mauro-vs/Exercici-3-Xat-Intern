import { isValidObjectId } from 'mongoose';
import { User } from '../models/User.js';
import { Message } from '../models/Message.js';
import { getOnlineIds } from '../socket/onlineUsers.js';

const ROLES = ['user', 'admin'];

// Números generales para las tarjetas del dashboard
export async function getStats(_req, res) {
  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);

  const [totalUsers, totalMessages, messagesToday, topSenders] = await Promise.all([
    User.countDocuments(),
    Message.countDocuments(),
    Message.countDocuments({ createdAt: { $gte: startOfDay } }),
    // Top 5 usuarios que más mensajes han enviado
    Message.aggregate([
      { $group: { _id: '$from', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 },
      { $lookup: { from: 'users', localField: '_id', foreignField: '_id', as: 'user' } },
      { $unwind: '$user' },
      { $project: { _id: 0, userId: { $toString: '$_id' }, username: '$user.username', count: 1 } },
    ]),
  ]);

  res.json({
    totalUsers,
    totalMessages,
    messagesToday,
    onlineUsers: getOnlineIds().length,
    topSenders,
  });
}

// Todos los usuarios con sus mensajes enviados y si están conectados
export async function listAllUsers(_req, res) {
  const [users, sentCounts] = await Promise.all([
    User.find().sort({ createdAt: -1 }),
    Message.aggregate([{ $group: { _id: '$from', count: { $sum: 1 } } }]),
  ]);

  const sentBy = new Map(sentCounts.map((c) => [c._id.toString(), c.count]));
  const online = new Set(getOnlineIds());

  res.json({
    users: users.map((user) => {
      const id = user._id.toString();
      return {
        ...user.toJSON(),
        _id: id,
        messagesSent: sentBy.get(id) ?? 0,
        online: online.has(id),
      };
    }),
  });
}

export async function updateUserRole(req, res) {
  const { id } = req.params;
  const { role } = req.body;

  if (!isValidObjectId(id)) return res.status(400).json({ message: 'Id no válido' });
  if (!ROLES.includes(role)) return res.status(400).json({ message: 'Rol no válido' });
  // Evita que el último admin se quite el rol a sí mismo y nadie pueda volver a entrar
  if (id === req.user.id) {
    return res.status(400).json({ message: 'No puedes cambiar tu propio rol' });
  }

  const user = await User.findByIdAndUpdate(id, { role }, { returnDocument: 'after' });
  if (!user) return res.status(404).json({ message: 'Usuario no encontrado' });

  res.json({ user });
}
