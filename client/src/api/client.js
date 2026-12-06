const API_URL = import.meta.env.VITE_API_URL;

// Envoltorio de fetch: añade JSON, el token y convierte los errores HTTP en excepciones
export async function apiFetch(path, { method = 'GET', body, token } = {}) {
  // FormData (subida de archivos) se envía tal cual: el navegador pone el Content-Type correcto
  const isFormData = body instanceof FormData;
  const headers = {};
  if (body && !isFormData) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${API_URL}${path}`, {
    method,
    headers,
    body: isFormData ? body : body ? JSON.stringify(body) : undefined,
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data.message || `Error ${res.status}`);
  }
  return data;
}
