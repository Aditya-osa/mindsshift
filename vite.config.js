import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';
// `vite build --mode single` produces one self-contained index.html
export default defineConfig(({ mode }) => ({
  plugins: [react(), mode === 'single' && viteSingleFile()].filter(Boolean),
  build: { assetsInlineLimit: mode === 'single' ? 100000000 : 4096, outDir: mode === 'single' ? 'dist-single' : 'dist' },
}));
