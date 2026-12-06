import { useEffect, useRef, useState } from 'react';

export default function MessageInput({ onSend, disabled }) {
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const inputRef = useRef(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) return;

    setSending(true);
    setError('');
    try {
      await onSend(trimmed);
      setText('');
    } catch (err) {
      setError(err.message);
    } finally {
      setSending(false);
      inputRef.current?.focus();
    }
  }

  return (
    <form className="message-input" onSubmit={handleSubmit}>
      {error && <p className="form-error">{error}</p>}
      <div className="message-input-row">
        <input
          ref={inputRef}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={disabled ? 'Sin conexión…' : 'Escribe un mensaje'}
          disabled={disabled}
          maxLength={2000}
        />
        <button type="submit" disabled={disabled || sending || !text.trim()}>
          Enviar
        </button>
      </div>
    </form>
  );
}
