import { defineConfig } from 'vite';
import { cpSync } from 'node:fs';

// Gambar dirujuk sebagai teks dalam src/main.js, jadi folder img disalin terus ke dist.
const salinGambar = {
  name: 'salin-gambar',
  apply: 'build',
  closeBundle() {
    cpSync('img', 'dist/img', { recursive: true });
  },
};

export default defineConfig({
  base: './',
  plugins: [salinGambar],
});
