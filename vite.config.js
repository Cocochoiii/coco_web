import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import sitePlugin from './build/site-plugin.js';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), sitePlugin()],
  server: { port: 5173, open: true },
  build: {
    outDir: 'dist',
    sourcemap: false,
    // three.js alone is ~600 kB minified; it's split out below, so silence the 500 kB warning
    chunkSizeWarningLimit: 700,
    rollupOptions: {
      output: {
        // Long-lived vendor chunks: editing content.js no longer busts the cached
        // copy of React / three.js / framer-motion in returning visitors' browsers.
        manualChunks: {
          react: ['react', 'react-dom', 'react-router-dom'],
          three: ['three'],
          motion: ['framer-motion', 'lenis'],
        },
      },
    },
  },
});
