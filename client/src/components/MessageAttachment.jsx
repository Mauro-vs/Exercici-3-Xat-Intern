import { downloadUrl, fileUrl, isImage } from '../utils/files.js';
import { formatFileSize } from '../utils/format.js';
import { IconFile } from './icons.jsx';

export default function MessageAttachment({ attachment, onImageLoad }) {
  if (isImage(attachment)) {
    return (
      <a href={fileUrl(attachment)} target="_blank" rel="noreferrer" className="attachment-image">
        <img src={fileUrl(attachment)} alt={attachment.name} onLoad={onImageLoad} />
      </a>
    );
  }

  return (
    <a href={downloadUrl(attachment)} className="attachment-file">
      <span className="attachment-icon">
        <IconFile size={22} />
      </span>
      <span className="attachment-info">
        <span className="attachment-name">{attachment.name}</span>
        <span className="attachment-size">{formatFileSize(attachment.size)} · descargar</span>
      </span>
    </a>
  );
}
