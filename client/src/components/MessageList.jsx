import { useEffect, useRef } from 'react';
import { formatTime } from '../utils/format.js';

export default function MessageList({ messages, myId, loading }) {
  const bottomRef = useRef(null);

  // Cada vez que cambian los mensajes, baja hasta el último
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  if (loading) return <div className="message-list empty">Cargando mensajes…</div>;
  if (messages.length === 0) {
    return <div className="message-list empty">Aún no hay mensajes. ¡Saluda!</div>;
  }

  return (
    <ul className="message-list">
      {messages.map((message) => {
        const mine = message.from === myId;
        return (
          <li key={message._id} className={`message ${mine ? 'mine' : 'theirs'}`}>
            <p>{message.text}</p>
            <span className="message-meta">
              {formatTime(message.createdAt)}
              {mine && (
                <span
                  className={`ticks${message.seen ? ' seen' : ''}`}
                  title={message.seen ? 'Visto' : 'Enviado'}
                >
                  {message.seen ? '✓✓' : '✓'}
                </span>
              )}
            </span>
          </li>
        );
      })}
      <li ref={bottomRef} aria-hidden="true" />
    </ul>
  );
}
