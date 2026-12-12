import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { viteSingleFile } from 'vite-plugin-singlefile';
import { fileURLToPath, URL } from 'node:url';

// `--mode preview` produce un singur fișier HTML (folosit pentru previzualizarea publicată).
export default defineConfig(({ mode }) => ({
  server: { strictPort: true, proxy: { '/api': { target: 'http://127.0.0.1:3000', changeOrigin: true } } },
  plugins: [react(), tailwindcss(), ...(mode === 'preview' ? [viteSingleFile()] : [])],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  build: { outDir: mode === 'preview' ? 'dist-preview' : 'dist' },
}));
