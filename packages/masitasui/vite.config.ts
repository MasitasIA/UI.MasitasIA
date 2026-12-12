import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const entry = resolve(here, 'src/index.ts');

/**
 * Rollup/Rolldown elimina las directivas de módulo ('use client').
 * Este plugin las vuelve a anteponer en cada módulo de salida que las tenía en la fuente.
 */
function preserveUseClient(): Plugin {
  return {
    name: 'masitas:preserve-use-client',
    renderChunk(code, chunk) {
      const id = chunk.facadeModuleId;
      if (!id || !/\.(t|j)sx?$/.test(id)) return null;
      const source = readFileSync(id, 'utf8');
      if (/^\s*['"]use client['"]/.test(source) && !/^\s*['"]use client['"]/.test(code)) {
        return { code: `'use client';\n${code}`, map: null };
      }
      return null;
    },
  };
}

export default defineConfig({
  plugins: [react(), preserveUseClient()],
  build: {
    outDir: 'dist',
    emptyOutDir: false,
    sourcemap: true,
    minify: false,
    target: 'es2022',
    lib: {
      // preserveModules emite un módulo por archivo: cada componente queda importable por separado.
      entry,
      formats: ['es'],
    },
    rollupOptions: {
      external: (id) =>
        id.endsWith('.css') ||
        id === 'react' ||
        id === 'react-dom' ||
        id.startsWith('react/') ||
        id.startsWith('react-dom/'),
      output: {
        preserveModules: true,
        preserveModulesRoot: 'src',
        entryFileNames: '[name].js',
      },
    },
  },
});
