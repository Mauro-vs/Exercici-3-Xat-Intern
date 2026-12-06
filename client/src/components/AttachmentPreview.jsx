import { useEffect, useState } from 'react';
import { formatFileSize } from '../utils/format.js';
import { IconFile, IconX } from './icons.jsx';

// Vista previa del archivo elegido ANTES de enviarlo
export default function AttachmentPreview({ file, onRemove }) {
  const [previewUrl, setPreviewUrl] = useState(null);

  // URL temporal para ver la imagen sin subirla. Hay que liberarla al cambiar/quitar el archivo
  useEffect(() => {
    if (!file.type.startsWith('image/')) return;
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => {
      URL.revokeObjectURL(url);
      setPreviewUrl(null);
    };
  }, [file]);

  return (
    <div className="attachment-preview">
      {previewUrl ? (
        <img src={previewUrl} alt={`Vista previa de ${file.name}`} />
      ) : (
        <span className="attachment-icon">
          <IconFile size={22} />
        </span>
      )}
      <span className="attachment-info">
        <span className="attachment-name">{file.name}</span>
        <span className="attachment-size">{formatFileSize(file.size)}</span>
      </span>
      <button type="button" className="icon-button" onClick={onRemove} aria-label="Quitar archivo">
        <IconX size={18} />
      </button>
    </div>
  );
}
