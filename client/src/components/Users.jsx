export default function Users({ users, onlineIds, activeUserId, onSelect }) {
  if (users.length === 0) {
    return <p className="users-empty">Aún no hay más usuarios</p>;
  }

  return (
    <ul className="users">
      {users.map((user) => {
        const online = onlineIds.includes(user._id);
        const active = user._id === activeUserId;

        return (
          <li key={user._id}>
            <button
              type="button"
              className={`user${active ? ' active' : ''}`}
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
  );
}
