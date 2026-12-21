import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

// Quick-test build: everything in one index.html. For M1 only.
// Textures, HDRI and models from M3 onward make this too large; use the normal build then.
export default defineConfig({
  base: './',
  plugins: [viteSingleFile()],
  build: {
    outDir: 'dist-single',
    emptyOutDir: true,
    sourcemap: false,
    assetsInlineLimit: 100000000,
    cssCodeSplit: false,
    rolldownOptions: { output: { codeSplitting: false } },
  },
});
