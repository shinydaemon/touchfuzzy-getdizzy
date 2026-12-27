import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

// Builds the game as one self-contained HTML file, for testing in a browser.
export default defineConfig({ plugins: [viteSingleFile()], build: { outDir: 'dist-web', chunkSizeWarningLimit: 4000 } });
