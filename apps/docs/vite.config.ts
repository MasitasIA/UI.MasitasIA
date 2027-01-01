import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));

function resolveManualChunk(id: string): string | undefined {
  const normalized = id.replace(/\\/g, '/');
  if (normalized.includes('/node_modules/')) {
    if (normalized.includes('/sucrase/')) return 'sucrase-compiler';
    if (normalized.includes('/react-router')) return 'router-vendor';
    if (
      normalized.includes('/react-dom/') ||
      normalized.includes('/react/') ||
      normalized.includes('/scheduler/')
    ) {
      return 'react-vendor';
    }
  }
  if (normalized.includes('/packages/masitasui/src/')) {
    if (normalized.includes('/examples/')) return undefined;
    if (normalized.includes('/data-viz/')) return 'masitas-dataviz';
    if (normalized.includes('/pixel-art/')) return 'masitas-pixel-art';
    if (
      normalized.includes('/backgrounds/') ||
      normalized.includes('/animations/') ||
      normalized.includes('/transitions/') ||
      normalized.includes('/effects/')
    ) {
      return 'masitas-creative';
    }
    if (
      normalized.includes('/core/') ||
      normalized.includes('/layouts/') ||
      normalized.includes('/lib/')
    ) {
      return 'masitas-core';
    }
  }
  return undefined;
}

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
      output: {
        manualChunks: resolveManualChunk,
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
