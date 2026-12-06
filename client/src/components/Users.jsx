import { GENERAL_CHAT_ID } from '../reducers/chatReducer.js';
import Avatar from './Avatar.jsx';
import { IconHash } from './icons.jsx';

export default function Users({ users, onlineIds, activeChatId, generalUnread, onSelect }) {
  return (
    <>
      <p className="sidebar-label">Canales</p>
      <ul className="chat-list">
        <li>
          <button
            type="button"
            className={`chat-item${activeChatId === GENERAL_CHAT_ID ? ' active' : ''}`}
            aria-current={activeChatId === GENERAL_CHAT_ID ? 'page' : undefined}
            onClick={() => onSelect(GENERAL_CHAT_ID)}
          >
            <span className="chat-item-icon">
              <IconHash size={18} />
            </span>
            <span className="chat-item-name">general</span>
            {generalUnread > 0 && <span className="badge">{generalUnread}</span>}
          </button>
        </li>
      </ul>

      <p className="sidebar-label">Mensajes directos</p>
      {users.length === 0 ? (
        <p className="sidebar-empty">Cuando alguien más se registre, aparecerá aquí.</p>
      ) : (
        <ul className="chat-list">
          {users.map((user) => {
            const online = onlineIds.includes(user._id);
            const active = user._id === activeChatId;
            return (
              <li key={user._id}>
                <button
                  type="button"
                  className={`chat-item${active ? ' active' : ''}${user.unread > 0 ? ' unread' : ''}`}
                  aria-current={active ? 'page' : undefined}
                  onClick={() => onSelect(user._id)}
                  title={online ? `${user.username} · en línea` : user.username}
                >
                  <Avatar name={user.username} size="sm" online={online} />
                  <span className="chat-item-name">{user.username}</span>
                  {user.unread > 0 && <span className="badge">{user.unread}</span>}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
