import { Fragment, useEffect, useRef } from 'react';
import { formatDayLabel, formatTime, isSameDay } from '../utils/format.js';
import MessageAttachment from './MessageAttachment.jsx';
import Avatar from './Avatar.jsx';

// Mensajes seguidos del mismo autor en menos de 5 min se agrupan visualmente
const GROUP_WINDOW_MS = 5 * 60 * 1000;
const SKELETON_ROWS = [
  ['theirs', 46],
  ['theirs', 62],
  ['mine', 38],
  ['theirs', 54],
  ['mine', 30],
];

function MessagesSkeleton() {
  return (
    <div className="message-list" aria-busy="true" aria-label="Cargando mensajes">
      {SKELETON_ROWS.map(([side, width], i) => (
        <div key={i} className={`skeleton-row ${side}`}>
          <span className="skeleton-bubble" style={{ width: `${width}%` }} />
        </div>
      ))}
    </div>
  );
}

export default function MessageList({ messages, myId, loading, getAuthorName, emptyState }) {
  const bottomRef = useRef(null);

  const scrollToBottom = () => bottomRef.current?.scrollIntoView({ behavior: 'smooth' });

  // Cada vez que cambian los mensajes, baja hasta el último
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  if (loading) return <MessagesSkeleton />;
  if (messages.length === 0) return <div className="message-list empty">{emptyState}</div>;

  return (
    <ol className="message-list" aria-live="polite">
      {messages.map((message, index) => {
        const previous = messages[index - 1];
        const mine = message.from === myId;
        const isPrivate = message.to !== null;
        const newDay = !previous || !isSameDay(previous.createdAt, message.createdAt);
        const grouped =
          !newDay &&
          previous.from === message.from &&
          new Date(message.createdAt) - new Date(previous.createdAt) < GROUP_WINDOW_MS;
        // En el general: avatar y nombre solo al empezar un grupo
        const showAuthor = !isPrivate && !mine && !grouped;
        const authorName = getAuthorName(message.from);

        return (
          <Fragment key={message._id}>
            {newDay && (
              <li className="day-separator">
                <span>{formatDayLabel(message.createdAt)}</span>
              </li>
            )}
            <li className={`message-row ${mine ? 'mine' : 'theirs'}${grouped ? ' grouped' : ''}`}>
              {!isPrivate &&
                !mine &&
                (showAuthor ? <Avatar name={authorName} size="sm" /> : <span className="avatar-spacer" />)}

              <div className="message">
                {showAuthor && <span className="message-author">{authorName}</span>}
                {message.attachment && (
                  // Las imágenes cargan después: al terminar, volvemos a bajar el scroll
                  <MessageAttachment attachment={message.attachment} onImageLoad={scrollToBottom} />
                )}
                {message.text && <p>{message.text}</p>}
                <span className="message-meta">
                  <time dateTime={message.createdAt}>{formatTime(message.createdAt)}</time>
                  {mine && isPrivate && (
                    <span
                      className={`ticks${message.seen ? ' seen' : ''}`}
                      title={message.seen ? 'Visto' : 'Enviado'}
                    >
                      {message.seen ? '✓✓' : '✓'}
                    </span>
                  )}
                </span>
              </div>
            </li>
          </Fragment>
        );
      })}
      <li ref={bottomRef} aria-hidden="true" />
    </ol>
  );
}
