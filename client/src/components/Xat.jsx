import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { Link } from 'react-router';
import { useAuth } from '../hooks/useAuth.js';
import { useSocket } from '../hooks/useSocket.js';
import { getUsers } from '../api/users.js';
import { getConversation, getGeneralMessages } from '../api/messages.js';
import { uploadFile } from '../api/uploads.js';
import {
  chatReducer,
  initialChatState,
  CHAT_ACTIONS,
  GENERAL_CHAT_ID,
} from '../reducers/chatReducer.js';
import Users from './Users.jsx';
import MessageList from './MessageList.jsx';
import MessageInput from './MessageInput.jsx';
import Avatar from './Avatar.jsx';
import Logo from './Logo.jsx';
import { IconChart, IconHash, IconLogout } from './icons.jsx';

export default function Xat() {
  const { user, token, logout } = useAuth();
  const myId = user._id;
  const { socket, connected } = useSocket(token);
  const [state, dispatch] = useReducer(chatReducer, initialChatState);
  const [loadError, setLoadError] = useState('');

  const { users, onlineIds, activeChatId, messages, loadingMessages, generalUnread } = state;
  const isGeneral = activeChatId === GENERAL_CHAT_ID;
  const activeUser = users.find((u) => u._id === activeChatId);

  // id → nombre, para poner el autor de cada mensaje en el chat general
  const namesById = useMemo(
    () => new Map([...users.map((u) => [u._id, u.username]), [myId, user.username]]),
    [users, myId, user.username]
  );
  const getAuthorName = (id) => namesById.get(id) ?? 'Usuario';

  // Los listeners del socket se registran una vez y "congelan" las variables de ese render.
  // Con refs siempre leen el valor ACTUAL sin tener que volver a registrarse.
  const activeChatIdRef = useRef(activeChatId);
  const namesByIdRef = useRef(namesById);
  useEffect(() => {
    activeChatIdRef.current = activeChatId;
    namesByIdRef.current = namesById;
  }, [activeChatId, namesById]);

  const loadUsers = useCallback(
    () =>
      getUsers(token)
        .then(({ users }) => dispatch({ type: CHAT_ACTIONS.USERS_LOADED, users }))
        .catch((err) => setLoadError(err.message)),
    [token]
  );

  // 1. Cargar la lista de usuarios y abrir el general por defecto
  useEffect(() => {
    loadUsers();
    dispatch({ type: CHAT_ACTIONS.CHAT_OPENED, chatId: GENERAL_CHAT_ID });
  }, [loadUsers]);

  // 2. Cargar el historial cuando cambia el chat abierto
  useEffect(() => {
    if (!activeChatId) return;
    let cancelled = false;

    const request =
      activeChatId === GENERAL_CHAT_ID
        ? getGeneralMessages(token)
        : getConversation(activeChatId, token);

    request
      .then(({ messages }) => {
        if (!cancelled) {
          dispatch({ type: CHAT_ACTIONS.MESSAGES_LOADED, chatId: activeChatId, messages });
        }
      })
      .catch((err) => {
        if (!cancelled) setLoadError(err.message);
      });

    return () => {
      cancelled = true;
    };
  }, [activeChatId, token]);

  // 3. Escuchar eventos en tiempo real
  useEffect(() => {
    if (!socket) return;

    function handleNewMessage(message) {
      dispatch({ type: CHAT_ACTIONS.MESSAGE_RECEIVED, message, myId });

      // Mensaje de alguien que no conocemos (se registró después) → recargamos la lista
      if (!namesByIdRef.current.has(message.from)) loadUsers();

      // Privado del chat que tengo abierto → lo estoy viendo → visto
      if (message.to !== null && message.from === activeChatIdRef.current) {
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
  }, [socket, myId, loadUsers]);

  function handleSelectChat(chatId) {
    if (chatId === activeChatId) return;
    dispatch({ type: CHAT_ACTIONS.CHAT_OPENED, chatId });
    if (chatId !== GENERAL_CHAT_ID) socket?.emit('messages:seen', { from: chatId });
  }

  async function handleSend(text, file) {
    // 1º el archivo por HTTP (fetch), 2º el mensaje por socket con los datos del archivo
    const attachment = file ? (await uploadFile(file, token)).attachment : null;

    try {
      const res = await socket
        .timeout(5000)
        .emitWithAck('message:send', { to: activeChatId, text, attachment });
      if (!res.ok) throw new Error(res.error);
    } catch (err) {
      // Si es el timeout de Socket.io, damos un mensaje entendible
      throw new Error(err.message.includes('timed out') ? 'Sin respuesta del servidor' : err.message);
    }
  }

  const emptyState = isGeneral ? (
    <div className="empty-state">
      <span className="empty-state-icon">
        <IconHash size={28} />
      </span>
      <h2>Aquí empieza #general</h2>
      <p>Todo lo que escribas en este canal lo verá todo el equipo.</p>
    </div>
  ) : (
    activeUser && (
      <div className="empty-state">
        <Avatar name={activeUser.username} size="lg" />
        <h2>Esta es tu conversación con {activeUser.username}</h2>
        <p>Solo vosotros dos podéis ver estos mensajes.</p>
      </div>
    )
  );

  return (
    <div className="app-shell">
      <a href="#chat" className="skip-link">
        Saltar al chat
      </a>

      <aside className="sidebar">
        <div className="sidebar-brand">
          <Logo withName />
          <span
            className={`connection${connected ? ' on' : ''}`}
            title={connected ? 'Conectado en tiempo real' : 'Reconectando…'}
          />
        </div>

        <nav className="sidebar-nav" aria-label="Chats">
          <Users
            users={users}
            onlineIds={onlineIds}
            activeChatId={activeChatId}
            generalUnread={generalUnread}
            onSelect={handleSelectChat}
          />
        </nav>

        <div className="sidebar-footer">
          <Avatar name={user.username} online={connected} />
          <div className="me">
            <strong>{user.username}</strong>
            <span>{user.role === 'admin' ? 'Administrador' : 'Miembro'}</span>
          </div>
          {user.role === 'admin' && (
            <Link to="/admin" className="icon-button" aria-label="Panel de administración" title="Panel de administración">
              <IconChart />
            </Link>
          )}
          <button type="button" className="icon-button" onClick={logout} aria-label="Cerrar sesión" title="Cerrar sesión">
            <IconLogout />
          </button>
        </div>
      </aside>

      <main id="chat" className="chat">
        {loadError && (
          <p className="banner-error" role="alert">
            {loadError}
          </p>
        )}

        {isGeneral || activeUser ? (
          <>
            <header className="chat-header">
              {isGeneral ? (
                <>
                  <span className="chat-header-icon">
                    <IconHash />
                  </span>
                  <div>
                    <h1>general</h1>
                    <p>
                      {onlineIds.length} {onlineIds.length === 1 ? 'persona en línea' : 'personas en línea'}
                    </p>
                  </div>
                </>
              ) : (
                <>
                  <Avatar name={activeUser.username} online={onlineIds.includes(activeChatId)} />
                  <div>
                    <h1>{activeUser.username}</h1>
                    <p>{onlineIds.includes(activeChatId) ? 'En línea' : 'Desconectado'}</p>
                  </div>
                </>
              )}
            </header>

            <MessageList
              messages={messages}
              myId={myId}
              loading={loadingMessages}
              getAuthorName={getAuthorName}
              emptyState={emptyState}
            />

            {/* key: al cambiar de chat el input se monta de nuevo y se vacía */}
            <MessageInput
              key={activeChatId}
              onSend={handleSend}
              disabled={!connected}
              placeholder={isGeneral ? 'Escribe en #general' : `Mensaje para ${activeUser.username}`}
            />
          </>
        ) : (
          <div className="message-list empty">
            <p className="muted">Elige un chat para empezar</p>
          </div>
        )}
      </main>
    </div>
  );
}
