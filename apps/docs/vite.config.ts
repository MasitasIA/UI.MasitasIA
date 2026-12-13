import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  base: process.env.MASITAS_BASE_URL ?? '/',
  plugins: [react()],
  server: {
    cors: true,
    headers: {
      'Access-Control-Allow-Origin': '*',
    },
  },
  preview: {
    cors: true,
    headers: {
      'Access-Control-Allow-Origin': '*',
    },
  },
  build: {
    rollupOptions: {
      input: {
        main: resolve(here, 'index.html'),
        sandbox: resolve(here, 'sandbox.html'),
      },
    },
  },
  resolve: {
    alias: {
      masitasui: resolve(here, '../../packages/masitasui/src/index.ts'),
      '@masitasui/src': resolve(here, '../../packages/masitasui/src'),
      '@masitasui/meta': resolve(here, '../../packages/masitasui/meta.ts'),
      '@masitasui/config': resolve(here, '../../masitas.config.ts'),
    },
  },
});
