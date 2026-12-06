import { useEffect, useReducer, useRef, useState } from 'react';
import { Link } from 'react-router';
import { useAuth } from '../hooks/useAuth.js';
import { useSocket } from '../hooks/useSocket.js';
import { getUsers } from '../api/users.js';
import { getConversation } from '../api/messages.js';
import { chatReducer, initialChatState, CHAT_ACTIONS } from '../reducers/chatReducer.js';
import Users from './Users.jsx';
import MessageList from './MessageList.jsx';
import MessageInput from './MessageInput.jsx';

export default function Xat() {
  const { user, token, logout } = useAuth();
  const myId = user._id;
  const { socket, connected } = useSocket(token);
  const [state, dispatch] = useReducer(chatReducer, initialChatState);
  const [loadError, setLoadError] = useState('');

  const { users, onlineIds, activeUserId, messages, loadingMessages } = state;
  const activeUser = users.find((u) => u._id === activeUserId);

  // Los listeners del socket se registran una vez y "congelan" las variables de ese render.
  // Con un ref siempre leen el chat abierto ACTUAL sin tener que volver a registrarse.
  const activeUserIdRef = useRef(activeUserId);
  useEffect(() => {
    activeUserIdRef.current = activeUserId;
  }, [activeUserId]);

  // 1. Cargar la lista de usuarios
  useEffect(() => {
    let cancelled = false;
    getUsers(token)
      .then(({ users }) => {
        if (!cancelled) dispatch({ type: CHAT_ACTIONS.USERS_LOADED, users });
      })
      .catch((err) => {
        if (!cancelled) setLoadError(err.message);
      });
    return () => {
      cancelled = true;
    };
  }, [token]);

  // 2. Cargar el historial cuando cambia el chat abierto
  useEffect(() => {
    if (!activeUserId) return;
    let cancelled = false;
    getConversation(activeUserId, token)
      .then(({ messages }) => {
        if (!cancelled) {
          dispatch({ type: CHAT_ACTIONS.MESSAGES_LOADED, userId: activeUserId, messages });
        }
      })
      .catch((err) => {
        if (!cancelled) setLoadError(err.message);
      });
    return () => {
      cancelled = true;
    };
  }, [activeUserId, token]);

  // 3. Escuchar eventos en tiempo real
  useEffect(() => {
    if (!socket) return;

    function handleNewMessage(message) {
      dispatch({ type: CHAT_ACTIONS.MESSAGE_RECEIVED, message, myId });
      // Si me llega del chat que tengo abierto, lo estoy viendo → visto
      if (message.from === activeUserIdRef.current) {
        socket.emit('messages:seen', { from: message.from });
      }
    }
    const handleSeen = ({ by }) => dispatch({ type: CHAT_ACTIONS.MESSAGES_SEEN, by });
    const handleOnline = (ids) => dispatch({ type: CHAT_ACTIONS.ONLINE_UPDATED, ids });

    socket.on('message:new', handleNewMessage);
    socket.on('messages:seen', handleSeen);
    socket.on('users:online', handleOnline);
    // Pedimos la lista inicial (se envía en cuanto conecte)
    socket.emit('users:online', handleOnline);

    // Cleanup: si no quitamos los listeners, se duplican en cada render del efecto
    return () => {
      socket.off('message:new', handleNewMessage);
      socket.off('messages:seen', handleSeen);
      socket.off('users:online', handleOnline);
    };
  }, [socket, myId]);

  function handleSelectUser(userId) {
    if (userId === activeUserId) return;
    dispatch({ type: CHAT_ACTIONS.CHAT_OPENED, userId });
    socket?.emit('messages:seen', { from: userId });
  }

  async function handleSend(text) {
    try {
      const res = await socket
        .timeout(5000)
        .emitWithAck('message:send', { to: activeUserId, text });
      if (!res.ok) throw new Error(res.error);
    } catch (err) {
      // Si es el timeout de Socket.io, damos un mensaje entendible
      throw new Error(err.message.includes('timed out') ? 'Sin respuesta del servidor' : err.message);
    }
  }

  return (
    <div className="chat-layout">
      <header className="chat-header">
        <span>
          <span className={`status${connected ? ' online' : ''}`} />
          Hola, <strong>{user.username}</strong>
        </span>
        <nav className="header-actions">
          {user.role === 'admin' && <Link to="/admin">Panel admin</Link>}
          <button onClick={logout}>Salir</button>
        </nav>
      </header>

      {loadError && <p className="form-error chat-error">{loadError}</p>}

      <div className="chat-body">
        <aside className="chat-sidebar">
          <h2>Usuarios</h2>
          <Users
            users={users}
            onlineIds={onlineIds}
            activeUserId={activeUserId}
            onSelect={handleSelectUser}
          />
        </aside>

        <main className="chat-main">
          {activeUser ? (
            <>
              <div className="chat-main-header">
                <span className={`status${onlineIds.includes(activeUserId) ? ' online' : ''}`} />
                {activeUser.username}
              </div>
              <MessageList messages={messages} myId={myId} loading={loadingMessages} />
              {/* key: al cambiar de chat el input se monta de nuevo y se vacía */}
              <MessageInput key={activeUserId} onSend={handleSend} disabled={!connected} />
            </>
          ) : (
            <div className="chat-placeholder">Elige un usuario para empezar a chatear</div>
          )}
        </main>
      </div>
    </div>
  );
}
