import bcrypt from 'bcryptjs';
import { User } from '../models/User.js';
import { signToken } from '../utils/jwt.js';

function validateCredentials(username, password) {
  if (!username || !password) return 'Usuario y contraseña obligatorios';
  if (username.trim().length < 3) return 'El usuario necesita al menos 3 caracteres';
  if (password.length < 6) return 'La contraseña necesita al menos 6 caracteres';
  return null;
}

export async function register(req, res) {
  const { username, password } = req.body;

  const error = validateCredentials(username, password);
  if (error) return res.status(400).json({ message: error });

  const exists = await User.exists({ username: username.trim() });
  if (exists) return res.status(409).json({ message: 'Ese usuario ya existe' });

  const hashed = await bcrypt.hash(password, 10);
  const user = await User.create({ username, password: hashed });

  res.status(201).json({ token: signToken(user), user });
}

export async function login(req, res) {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ message: 'Usuario y contraseña obligatorios' });
  }

  // +password porque en el modelo lo tenemos con select: false
  const user = await User.findOne({ username: username.trim() }).select('+password');
  const valid = user && (await bcrypt.compare(password, user.password));

  // Mismo mensaje en ambos casos para no revelar qué usuarios existen
  if (!valid) return res.status(401).json({ message: 'Credenciales incorrectas' });

  res.json({ token: signToken(user), user });
}

// Sirve al cliente para comprobar si el token guardado sigue siendo válido
export async function me(req, res) {
  const user = await User.findById(req.user.id);
  if (!user) return res.status(404).json({ message: 'Usuario no encontrado' });
  res.json({ user });
}
