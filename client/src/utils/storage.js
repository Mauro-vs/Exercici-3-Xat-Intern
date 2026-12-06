// Único sitio que toca localStorage: si mañana cambia la clave, se cambia aquí
const TOKEN_KEY = 'xat_token';

export const storage = {
  getToken: () => localStorage.getItem(TOKEN_KEY),
  setToken: (token) => localStorage.setItem(TOKEN_KEY, token),
  removeToken: () => localStorage.removeItem(TOKEN_KEY),
};
