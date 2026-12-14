import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';

// Dua halaman: daftar/pencarian (index.html) dan detail (detail.html)
export default defineConfig({
  base: './',
  build: {
    rollupOptions: {
      input: {
        main: fileURLToPath(new URL('./index.html', import.meta.url)),
        detail: fileURLToPath(new URL('./detail.html', import.meta.url)),
      },
    },
  },
});
