import { verifyToken } from '../utils/jwt.js';
import { User } from '../models/User.js';

// Protege rutas: exige "Authorization: Bearer <token>"
export function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const [type, token] = header.split(' ');

  if (type !== 'Bearer' || !token) {
    return res.status(401).json({ message: 'No autenticado' });
  }

  try {
    req.user = verifyToken(token); // { id, username, role }
    next();
  } catch {
    return res.status(401).json({ message: 'Token inválido o caducado' });
  }
}

// Comprobamos el rol en la BD y no en el token: si a alguien le quitan el admin,
// pierde el acceso al momento aunque su token diga lo contrario
export async function requireAdmin(req, res, next) {
  const user = await User.findById(req.user.id);
  if (user?.role !== 'admin') {
    return res.status(403).json({ message: 'Solo administradores' });
  }
  next();
}
