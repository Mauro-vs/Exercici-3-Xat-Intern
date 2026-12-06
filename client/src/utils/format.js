const timeFormatter = new Intl.DateTimeFormat('es-ES', { hour: '2-digit', minute: '2-digit' });

export const formatTime = (isoDate) => timeFormatter.format(new Date(isoDate));

const dateFormatter = new Intl.DateTimeFormat('es-ES', { dateStyle: 'medium' });

export const formatDate = (isoDate) => dateFormatter.format(new Date(isoDate));

export function formatFileSize(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export const isSameDay = (a, b) => new Date(a).toDateString() === new Date(b).toDateString();

const dayFormatter = new Intl.DateTimeFormat('es-ES', { weekday: 'long', day: 'numeric', month: 'long' });

// Etiqueta de los separadores de día: "Hoy", "Ayer" o "viernes, 4 de diciembre"
export function formatDayLabel(isoDate) {
  const date = new Date(isoDate);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);

  if (isSameDay(date, today)) return 'Hoy';
  if (isSameDay(date, yesterday)) return 'Ayer';
  return dayFormatter.format(date);
}
