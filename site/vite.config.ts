import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'node:path';

const base = process.env.BASE || '/';
const noindex = process.env.NOINDEX === '1';

// Тестовая версия на /new/ не должна попадать в поиск (иначе дубли основного сайта)
const robots = (): Plugin => ({
  name: 'robots-meta',
  transformIndexHtml: (html) => (noindex ? html.replace('<meta charset="utf-8" />', '<meta charset="utf-8" />\n    <meta name="robots" content="noindex, nofollow" />') : html),
});

export default defineConfig({
  base,
  plugins: [react(), robots()],
  build: {
    outDir: 'dist',
    sourcemap: false,
    emptyOutDir: true,
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        account: resolve(__dirname, 'account/index.html'),
        admin: resolve(__dirname, 'admin/index.html'),
      },
    },
  },
});
