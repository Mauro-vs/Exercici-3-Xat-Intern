import { useEffect, useState } from 'react';
import { io } from 'socket.io-client';

// Abre una conexión autenticada mientras haya token y la cierra al salir
export function useSocket(token) {
  const [socket, setSocket] = useState(null);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    if (!token) return;

    // Sin URL → se conecta al mismo sitio desde el que se ha cargado la web
    const newSocket = io({ auth: { token } });

    const onConnect = () => setConnected(true);
    const onDisconnect = () => setConnected(false);
    newSocket.on('connect', onConnect);
    newSocket.on('disconnect', onDisconnect);

    setSocket(newSocket);

    return () => {
      newSocket.off('connect', onConnect);
      newSocket.off('disconnect', onDisconnect);
      newSocket.disconnect();
      setSocket(null);
      setConnected(false);
    };
  }, [token]);

  return { socket, connected };
}
