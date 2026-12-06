import { downloadUrl, fileUrl, isImage } from '../utils/files.js';
import { formatFileSize } from '../utils/format.js';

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
      <span className="attachment-icon" aria-hidden="true">📄</span>
      <span className="attachment-info">
        <span className="attachment-name">{attachment.name}</span>
        <span className="attachment-size">{formatFileSize(attachment.size)}</span>
      </span>
    </a>
  );
}
