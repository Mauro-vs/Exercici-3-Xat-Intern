// Uso: npm run make-admin -- <usuario>
import mongoose from 'mongoose';
import { User } from '../models/User.js';

const username = process.argv[2];
if (!username) {
  console.error('Uso: npm run make-admin -- <usuario>');
  process.exit(1);
}

await mongoose.connect(process.env.MONGO_URI);

const user = await User.findOneAndUpdate(
  { username },
  { role: 'admin' },
  { returnDocument: 'after' }
);

console.log(user ? `✔ ${user.username} ahora es admin` : `✘ No existe el usuario "${username}"`);

await mongoose.disconnect();
process.exitCode = user ? 0 : 1;
