import { verifyToken } from '../utils/jwt.js';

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

export function requireAdmin(req, res, next) {
  if (req.user?.role !== 'admin') {
    return res.status(403).json({ message: 'Solo administradores' });
  }
  next();
}
