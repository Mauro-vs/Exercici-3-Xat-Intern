// userId -> nº de conexiones abiertas (un usuario puede tener varias pestañas)
const connections = new Map();

export function addConnection(userId) {
  const count = (connections.get(userId) ?? 0) + 1;
  connections.set(userId, count);
  return count === 1; // true si acaba de pasar a "en línea"
}

export function removeConnection(userId) {
  const count = (connections.get(userId) ?? 1) - 1;
  if (count <= 0) {
    connections.delete(userId);
    return true; // true si acaba de pasar a "desconectado"
  }
  connections.set(userId, count);
  return false;
}

export const getOnlineIds = () => [...connections.keys()];
