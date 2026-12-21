import { defineConfig } from 'vite';

// Base path stays "/" until the GitHub Pages repo is set (T-M8-01).
export default defineConfig({
  base: '/',
  build: {
    target: 'es2022',
    outDir: 'dist',
    sourcemap: true,
  },
  server: {
    port: 5173,
  },
});
