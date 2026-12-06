import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { useAuth } from '../hooks/useAuth.js';
import { getAdminStats, getAdminUsers, updateUserRole } from '../api/admin.js';
import { formatDate } from '../utils/format.js';
import StatCard from './StatCard.jsx';
import Avatar from './Avatar.jsx';
import Logo from './Logo.jsx';
import { IconArrowLeft, IconLogout, IconRefresh } from './icons.jsx';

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

  const maxSent = stats?.topSenders[0]?.count ?? 1;

  return (
    <div className="admin">
      <header className="admin-topbar">
        <Link to="/" className="back-link">
          <IconArrowLeft size={18} />
          Volver al chat
        </Link>
        <Logo withName />
        <button type="button" className="icon-button" onClick={logout} aria-label="Cerrar sesión" title="Cerrar sesión">
          <IconLogout />
        </button>
      </header>

      <main className="admin-main">
        <div className="admin-heading">
          <div>
            <p className="eyebrow">Panel de administración</p>
            <h1>Así va el equipo, {user.username}</h1>
          </div>
          <button type="button" className="button button-ghost" onClick={() => setReloadKey((k) => k + 1)}>
            <IconRefresh size={18} />
            Actualizar
          </button>
        </div>

        {error && (
          <p className="banner-error" role="alert">
            {error}
          </p>
        )}

        {!stats ? (
          !error && (
            <div className="stats-grid" aria-busy="true">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="stat-card skeleton-card" />
              ))}
            </div>
          )
        ) : (
          <>
            <section className="stats-grid" aria-label="Estadísticas">
              <StatCard label="Conectados ahora" value={stats.onlineUsers} hint={`de ${stats.totalUsers} usuarios`} highlight />
              <StatCard label="Usuarios" value={stats.totalUsers} />
              <StatCard label="Mensajes hoy" value={stats.messagesToday} />
              <StatCard label="Mensajes totales" value={stats.totalMessages} />
            </section>

            <div className="admin-panels">
              <section className="panel" aria-labelledby="users-title">
                <h2 id="users-title">Usuarios</h2>
                <div className="table-wrapper">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Usuario</th>
                        <th>Rol</th>
                        <th className="numeric">Mensajes</th>
                        <th>Alta</th>
                        <th>
                          <span className="sr-only">Acciones</span>
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {users.map((u) => (
                        <tr key={u._id}>
                          <td>
                            <span className="user-cell">
                              <Avatar name={u.username} size="sm" online={u.online} />
                              {u.username}
                              {u._id === user._id && <span className="muted">(tú)</span>}
                            </span>
                          </td>
                          <td>
                            <span className={`role-tag ${u.role}`}>{u.role === 'admin' ? 'Admin' : 'Miembro'}</span>
                          </td>
                          <td className="numeric">{u.messagesSent}</td>
                          <td className="muted">{formatDate(u.createdAt)}</td>
                          <td className="actions">
                            {u._id !== user._id && (
                              <button type="button" className="text-button" onClick={() => handleToggleRole(u)}>
                                {u.role === 'admin' ? 'Quitar admin' : 'Hacer admin'}
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>

              <section className="panel" aria-labelledby="top-title">
                <h2 id="top-title">Quién más escribe</h2>
                {stats.topSenders.length === 0 ? (
                  <p className="muted">Todavía no hay mensajes. Rompe el hielo en #general.</p>
                ) : (
                  <ol className="top-list">
                    {stats.topSenders.map((s, i) => (
                      <li key={s.userId}>
                        <span className="top-rank">{i + 1}</span>
                        <span className="top-name">{s.username}</span>
                        <span className="top-count">{s.count}</span>
                        {/* Barra proporcional al que más ha escrito */}
                        <span className="top-bar" style={{ width: `${(s.count / maxSent) * 100}%` }} />
                      </li>
                    ))}
                  </ol>
                )}
              </section>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
