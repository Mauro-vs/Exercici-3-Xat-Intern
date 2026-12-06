import { useEffect, useRef } from 'react';
import { formatTime } from '../utils/format.js';
import MessageAttachment from './MessageAttachment.jsx';

export default function MessageList({ messages, myId, loading, getAuthorName }) {
  const bottomRef = useRef(null);

  const scrollToBottom = () => bottomRef.current?.scrollIntoView({ behavior: 'smooth' });

  // Cada vez que cambian los mensajes, baja hasta el último
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  if (loading) return <div className="message-list empty">Cargando mensajes…</div>;
  if (messages.length === 0) {
    return <div className="message-list empty">Aún no hay mensajes. ¡Saluda! 👋</div>;
  }

  return (
    <ul className="message-list">
      {messages.map((message, index) => {
        const mine = message.from === myId;
        const isPrivate = message.to !== null;
        // En el general, el nombre solo se pone cuando cambia el autor
        const showAuthor = !isPrivate && !mine && messages[index - 1]?.from !== message.from;

        return (
          <li key={message._id} className={`message ${mine ? 'mine' : 'theirs'}`}>
            {showAuthor && <span className="message-author">{getAuthorName(message.from)}</span>}
            {message.attachment && (
              // Las imágenes cargan después: al terminar, volvemos a bajar el scroll
              <MessageAttachment attachment={message.attachment} onImageLoad={scrollToBottom} />
            )}
            {message.text && <p>{message.text}</p>}
            <span className="message-meta">
              {formatTime(message.createdAt)}
              {mine && isPrivate && (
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
