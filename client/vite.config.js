import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const API_TARGET = 'http://localhost:3000';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    host: true, // accesible también desde otros equipos de la red
    // En desarrollo, Vite reenvía la API y el socket al backend:
    // así el cliente siempre usa rutas relativas, igual que en producción
    proxy: {
      '/api': API_TARGET,
      '/socket.io': { target: API_TARGET, ws: true },
    },
  },
});
