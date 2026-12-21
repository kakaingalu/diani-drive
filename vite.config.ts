import { defineConfig } from 'vite';

// Base path stays "/" until the GitHub Pages repo is set (T-M8-01).
export default defineConfig({
  base: '/',
  build: {
    target: 'es2022',
    outDir: 'dist',
    // Cloudflare Pages rejects individual assets larger than 25 MiB.
    // Keep source maps out of the production deployment bundle.
    sourcemap: false,
  },
  server: {
    port: 5173,
  },
});
