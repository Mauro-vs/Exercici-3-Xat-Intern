const timeFormatter = new Intl.DateTimeFormat('es-ES', { hour: '2-digit', minute: '2-digit' });

export const formatTime = (isoDate) => timeFormatter.format(new Date(isoDate));

const dateFormatter = new Intl.DateTimeFormat('es-ES', { dateStyle: 'medium' });

export const formatDate = (isoDate) => dateFormatter.format(new Date(isoDate));

export function formatFileSize(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
