import { defineConfig } from 'vitest/config';
import preact from '@preact/preset-vite';

// Na serwer (ironhub.jgd.waw.pl) budujemy z BASE_PATH=/; domyślna ścieżka została po GitHub Pages.
export default defineConfig(({ command }) => ({
  base: command === 'build' ? (process.env.BASE_PATH ?? '/Iron-Hub/') : '/',
  plugins: [preact()],
  test: {
    include: ['tests/**/*.test.ts'],
    environment: 'node',
  },
}));
