import { lazy, Suspense, useEffect, useRef, useState } from 'react';

// lazy: la librería solo se descarga la primera vez que se abre el selector
const EmojiPicker = lazy(() => import('emoji-picker-react'));

export default function EmojiButton({ onSelect, disabled }) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  // Mientras está abierto: cerrar al hacer clic fuera o pulsar Escape
  useEffect(() => {
    if (!open) return;

    function handleClickOutside(e) {
      if (!containerRef.current?.contains(e.target)) setOpen(false);
    }
    function handleEscape(e) {
      if (e.key === 'Escape') setOpen(false);
    }

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [open]);

  return (
    <div className="emoji-button" ref={containerRef}>
      <button
        type="button"
        className="icon-button"
        onClick={() => setOpen((prev) => !prev)}
        disabled={disabled}
        aria-label="Emojis"
        aria-expanded={open}
      >
        😊
      </button>

      {open && (
        <div className="emoji-popover">
          <Suspense fallback={<div className="emoji-loading">Cargando…</div>}>
            <EmojiPicker
              onEmojiClick={(emojiData) => onSelect(emojiData.emoji)}
              width={320}
              height={380}
              previewConfig={{ showPreview: false }}
              searchPlaceholder="Buscar emoji"
              lazyLoadEmojis
            />
          </Suspense>
        </div>
      )}
    </div>
  );
}
