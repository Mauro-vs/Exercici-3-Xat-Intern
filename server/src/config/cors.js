// Orígenes permitidos para peticiones desde OTRO dominio/puerto (lista separada por comas).
// En el modo normal no hace falta: Express sirve la web y todo va por el mismo puerto,
// y en desarrollo Vite hace de proxy. Solo se usa si alojas el cliente en otro sitio.
export const allowedOrigins = (process.env.CLIENT_URL ?? '')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);
