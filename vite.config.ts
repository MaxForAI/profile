import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { blogPlugin } from './scripts/blog.mjs';
import { staticPreview } from './scripts/preview.mjs';

export default defineConfig(({ mode, isPreview }) => ({
  plugins: [react(), blogPlugin(mode === 'drafts'), isPreview && staticPreview()],
  appType: isPreview ? 'mpa' : 'spa',
  base: './',
  server: {
    host: '127.0.0.1',
    open: false,
    fs: { deny: ['.env', '.env.*', '*.{crt,pem}', '**/.git/**', '**/content/*.local/**', '**/dist-local/**'] },
  },
  preview: { host: '127.0.0.1', open: false },
  build: {
    outDir: mode === 'drafts' ? 'dist-local' : 'dist',
    target: 'es2020',
    copyPublicDir: false, // The static build copies published assets in scripts/prerender.mjs.
    minify: 'terser',
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/react')) return 'react-vendor';
        },
      },
    },
  },
}));
