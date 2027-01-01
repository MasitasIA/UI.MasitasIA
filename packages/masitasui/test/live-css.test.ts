import { describe, expect, it } from 'vitest';
import {
  extractScopedCustomProperties,
  transformLiveCss,
} from '../../../apps/docs/src/sandbox/transform-live-css';

describe('LiveEditor CSS en vivo — transformLiveCss', () => {
  it('extrae custom properties de .live-scope ignorando comentarios y propiedades normales', () => {
    const css = `
      /* comentario con --ms-btn-bg: red; */
      .live-scope {
        background: #111;
        --ms-btn-bg: #16a34a;
        --ms-px: 4px;
        padding: 24px;
      }
      .live-scope .ms-btn {
        --ms-only-child: blue;
        letter-spacing: 0.2em;
      }
    `;

    expect(extractScopedCustomProperties(css)).toEqual([
      '--ms-btn-bg: #16a34a;',
      '--ms-px: 4px;',
    ]);
  });

  it('reescribe .live-scope a #sandbox-root y propaga variables sobre :root, .ms-* y portales', () => {
    const css = `.live-scope {\n  --ms-btn-bg: rgb(0, 128, 0);\n  padding: 16px;\n}`;
    const out = transformLiveCss(css);

    expect(out).toContain('#sandbox-root {');
    expect(out).toContain('padding: 16px;');
    expect(out).toContain('#sandbox-root [class*="ms-"]');
    expect(out).toContain('body > [class*="ms-"]');
    expect(out).toContain('--ms-btn-bg: rgb(0, 128, 0);');
    // Las propiedades normales no deben filtrarse al bloque propagado
    expect(out.split('/* Propagación')[1]).not.toContain('padding: 16px;');
  });

  it('no agrega bloque extra si no hay custom properties activas', () => {
    const css = `.live-scope {\n  /* --ms-btn-bg: #6f3bbf; */\n}\n`;
    const out = transformLiveCss(css);

    expect(out).toContain('#sandbox-root');
    expect(out).not.toContain('Propagación de variables');
  });
});
