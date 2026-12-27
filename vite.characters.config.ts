import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

// Builds the stage 1 character test page as one self-contained HTML file.
export default defineConfig({
  plugins: [viteSingleFile()],
  build: { outDir: 'dist-characters', rollupOptions: { input: 'characters.html' }, chunkSizeWarningLimit: 4000 },
});
