import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    strictPort: false,
    proxy: {
      '/api': 'http://127.0.0.1:4592',
      '/uploads': 'http://127.0.0.1:4592',
    },
  },
  preview: {
    port: 4591,
    strictPort: true,
    host: '127.0.0.1',
  },
});
