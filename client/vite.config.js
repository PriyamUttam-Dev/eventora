import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// In development the React app runs on :5173 and forwards API + uploaded files to
// the Express server on :5000, so the browser sees ONE origin (cookies just work).
export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        // Long-lived vendor chunks: cached by browsers across deploys of our own code.
        manualChunks: {
          react: ['react', 'react-dom', 'react-router-dom'],
          motion: ['motion', 'framer-motion'],
        },
      },
    },
  },
  server: {
    port: 5173,
    proxy: {
      '/api': 'http://localhost:5000',
      '/uploads': 'http://localhost:5000',
    },
  },
});
