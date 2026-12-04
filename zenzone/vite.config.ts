import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// In dev the React app runs on 5173 and talks to the Express API on 3001.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: { '/api': 'http://localhost:3001' },
  },
});
