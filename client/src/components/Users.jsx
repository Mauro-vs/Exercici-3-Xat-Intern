import { GENERAL_CHAT_ID } from '../reducers/chatReducer.js';

export default function Users({ users, onlineIds, activeChatId, generalUnread, onSelect }) {
  return (
    <>
      <h2>Canales</h2>
      <ul className="users">
        <li>
          <button
            type="button"
            className={`user${activeChatId === GENERAL_CHAT_ID ? ' active' : ''}`}
            onClick={() => onSelect(GENERAL_CHAT_ID)}
          >
            <span className="channel-icon">#</span>
            <span className="user-name">General</span>
            {generalUnread > 0 && <span className="badge">{generalUnread}</span>}
          </button>
        </li>
      </ul>

      <h2>Mensajes directos</h2>
      {users.length === 0 ? (
        <p className="users-empty">Aún no hay más usuarios</p>
      ) : (
        <ul className="users">
          {users.map((user) => {
            const online = onlineIds.includes(user._id);
            return (
              <li key={user._id}>
                <button
                  type="button"
                  className={`user${user._id === activeChatId ? ' active' : ''}`}
                  onClick={() => onSelect(user._id)}
                >
                  <span
                    className={`status${online ? ' online' : ''}`}
                    title={online ? 'En línea' : 'Desconectado'}
                  />
                  <span className="user-name">{user.username}</span>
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
