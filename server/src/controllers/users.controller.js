import { Types } from 'mongoose';
import { User } from '../models/User.js';
import { Message } from '../models/Message.js';

// Todos los usuarios menos yo, con cuántos mensajes suyos tengo sin leer
export async function listUsers(req, res) {
  const myId = new Types.ObjectId(req.user.id);

  const [users, unreadCounts] = await Promise.all([
    User.find({ _id: { $ne: myId } }).sort({ username: 1 }),
    Message.aggregate([
      { $match: { to: myId, seen: false } },
      { $group: { _id: '$from', count: { $sum: 1 } } },
    ]),
  ]);

  const unreadBy = new Map(unreadCounts.map((u) => [u._id.toString(), u.count]));

  res.json({
    users: users.map((user) => ({
      ...user.toJSON(),
      _id: user._id.toString(),
      unread: unreadBy.get(user._id.toString()) ?? 0,
    })),
  });
}
