import { useEffect, useRef, useState } from 'react';
import EmojiButton from './EmojiButton.jsx';
import AttachmentPreview from './AttachmentPreview.jsx';
import { IconPaperclip, IconSend } from './icons.jsx';
import { ACCEPTED_FILES, ALLOWED_MIME_TYPES, MAX_FILE_SIZE } from '../utils/files.js';

export default function MessageInput({ onSend, disabled, placeholder }) {
  const [text, setText] = useState('');
  const [file, setFile] = useState(null);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const inputRef = useRef(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  function selectFile(selected) {
    if (!selected) return;
    if (!ALLOWED_MIME_TYPES.includes(selected.type)) {
      return setError('Ese tipo de archivo no está permitido. Prueba con una imagen, PDF, TXT, ZIP u Office.');
    }
    if (selected.size > MAX_FILE_SIZE) {
      return setError('El archivo supera los 10 MB.');
    }
    setError('');
    setFile(selected);
  }

  function handleFileChange(e) {
    selectFile(e.target.files[0]);
    e.target.value = ''; // así se puede volver a elegir el mismo archivo
  }

  // Ctrl+V de una imagen (por ejemplo una captura) la adjunta directamente
  function handlePaste(e) {
    const pasted = e.clipboardData.files[0];
    if (pasted) {
      e.preventDefault();
      selectFile(pasted);
    }
  }

  // Inserta el emoji donde está el cursor, no siempre al final
  function insertEmoji(emoji) {
    const input = inputRef.current;
    const start = input?.selectionStart ?? text.length;
    const end = input?.selectionEnd ?? text.length;
    setText(text.slice(0, start) + emoji + text.slice(end));

    // Tras el re-render, devolvemos el foco y colocamos el cursor después del emoji
    requestAnimationFrame(() => {
      const position = start + emoji.length;
      input?.focus();
      input?.setSelectionRange(position, position);
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const trimmed = text.trim();
    if ((!trimmed && !file) || sending) return;

    setSending(true);
    setError('');
    try {
      await onSend(trimmed, file);
      setText('');
      setFile(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setSending(false);
      inputRef.current?.focus();
    }
  }

  const canSend = !disabled && !sending && (text.trim() || file);

  return (
    <form className="composer" onSubmit={handleSubmit}>
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      {file && <AttachmentPreview file={file} onRemove={() => setFile(null)} />}

      <div className={`composer-box${disabled ? ' disabled' : ''}`}>
        <EmojiButton onSelect={insertEmoji} disabled={disabled} />

        <button
          type="button"
          className="icon-button"
          onClick={() => fileInputRef.current?.click()}
          disabled={disabled}
          aria-label="Adjuntar archivo"
          title="Adjuntar archivo (también puedes pegar una imagen con Ctrl+V)"
        >
          <IconPaperclip />
        </button>
        <input ref={fileInputRef} type="file" accept={ACCEPTED_FILES} onChange={handleFileChange} hidden />

        <input
          ref={inputRef}
          className="composer-input"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onPaste={handlePaste}
          placeholder={disabled ? 'Reconectando…' : placeholder}
          aria-label="Mensaje"
          disabled={disabled}
          maxLength={2000}
        />

        <button type="submit" className="send-button" disabled={!canSend} aria-label="Enviar">
          <IconSend size={18} />
        </button>
      </div>
    </form>
  );
}
