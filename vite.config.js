import { defineConfig } from 'vite';

export default defineConfig({
  base: '/',
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    sourcemap: true,
    // Ensure large files like covers/fonts don't trip limits unnecessarily
    chunkSizeWarningLimit: 1500,
  },
  server: {
    port: 3000,
    open: false,
  },
});
