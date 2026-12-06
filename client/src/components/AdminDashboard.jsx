import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { useAuth } from '../hooks/useAuth.js';
import { getAdminStats, getAdminUsers, updateUserRole } from '../api/admin.js';
import { formatDate } from '../utils/format.js';
import StatCard from './StatCard.jsx';

export default function AdminDashboard() {
  const { user, token, logout } = useAuth();
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [error, setError] = useState('');
  // Cambiar este número fuerza a que el useEffect vuelva a cargar los datos
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    Promise.all([getAdminStats(token), getAdminUsers(token)])
      .then(([statsData, usersData]) => {
        if (cancelled) return;
        setStats(statsData);
        setUsers(usersData.users);
        setError('');
      })
      .catch((err) => {
        if (!cancelled) setError(err.message);
      });

    return () => {
      cancelled = true;
    };
  }, [token, reloadKey]);

  async function handleToggleRole(target) {
    const newRole = target.role === 'admin' ? 'user' : 'admin';
    try {
      const { user: updated } = await updateUserRole(target._id, newRole, token);
      setUsers((prev) => prev.map((u) => (u._id === target._id ? { ...u, role: updated.role } : u)));
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="admin-layout">
      <header className="chat-header">
        <span>
          Panel de administración · <strong>{user.username}</strong>
        </span>
        <nav className="header-actions">
          <Link to="/">Volver al chat</Link>
          <button onClick={logout}>Salir</button>
        </nav>
      </header>

      <main className="admin-main">
        {error && <p className="form-error">{error}</p>}

        {!stats ? (
          !error && <p className="loading">Cargando…</p>
        ) : (
          <>
            <section className="stats-grid">
              <StatCard label="Usuarios" value={stats.totalUsers} />
              <StatCard label="Conectados ahora" value={stats.onlineUsers} />
              <StatCard label="Mensajes totales" value={stats.totalMessages} />
              <StatCard label="Mensajes hoy" value={stats.messagesToday} />
            </section>

            <section className="admin-panels">
              <div className="admin-card">
                <div className="admin-card-header">
                  <h2>Usuarios</h2>
                  <button onClick={() => setReloadKey((k) => k + 1)}>Actualizar</button>
                </div>
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Usuario</th>
                      <th>Estado</th>
                      <th>Rol</th>
                      <th>Mensajes</th>
                      <th>Alta</th>
                      <th />
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((u) => (
                      <tr key={u._id}>
                        <td>{u.username}</td>
                        <td>
                          <span className={`status${u.online ? ' online' : ''}`} />
                          {u.online ? 'En línea' : 'Desconectado'}
                        </td>
                        <td>
                          <span className={`role-tag ${u.role}`}>{u.role}</span>
                        </td>
                        <td>{u.messagesSent}</td>
                        <td>{formatDate(u.createdAt)}</td>
                        <td>
                          {u._id !== user._id && (
                            <button className="btn-small" onClick={() => handleToggleRole(u)}>
                              {u.role === 'admin' ? 'Quitar admin' : 'Hacer admin'}
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="admin-card">
                <h2>Más activos</h2>
                {stats.topSenders.length === 0 ? (
                  <p className="users-empty">Aún no hay mensajes</p>
                ) : (
                  <ol className="top-list">
                    {stats.topSenders.map((s) => (
                      <li key={s.userId}>
                        <span>{s.username}</span>
                        <strong>{s.count}</strong>
                      </li>
                    ))}
                  </ol>
                )}
              </div>
            </section>
          </>
        )}
      </main>
    </div>
  );
}
