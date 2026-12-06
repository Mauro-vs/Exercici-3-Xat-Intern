const timeFormatter = new Intl.DateTimeFormat('es-ES', { hour: '2-digit', minute: '2-digit' });

export const formatTime = (isoDate) => timeFormatter.format(new Date(isoDate));

const dateFormatter = new Intl.DateTimeFormat('es-ES', { dateStyle: 'medium' });

export const formatDate = (isoDate) => dateFormatter.format(new Date(isoDate));
