import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { IconSmiley } from './icons.jsx';

// lazy: la librería y los nombres de los emojis en castellano solo se descargan
// la primera vez que se abre el selector
const EmojiPicker = lazy(async () => {
  const [{ default: Picker }, { default: emojisEs }] = await Promise.all([
    import('emoji-picker-react'),
    import('emoji-picker-react/data/emojis-es'),
  ]);
  return { default: (props) => <Picker emojiData={emojisEs} {...props} /> };
});

const LABELS = { searchPlaceholder: 'Buscar emoji', searchLabel: 'Buscar un emoji' };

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
        className={`icon-button${open ? ' pressed' : ''}`}
        onClick={() => setOpen((prev) => !prev)}
        disabled={disabled}
        aria-label="Emojis"
        aria-expanded={open}
      >
        <IconSmiley />
      </button>

      {open && (
        <div className="emoji-popover">
          <Suspense fallback={<div className="emoji-loading">Cargando emojis…</div>}>
            <EmojiPicker
              onEmojiClick={(emojiData) => onSelect(emojiData.emoji)}
              colorScheme="auto"
              width={330}
              height={380}
              previewConfig={{ showPreview: false }}
              labels={LABELS}
              lazyLoadEmojis
            />
          </Suspense>
        </div>
      )}
    </div>
  );
}
