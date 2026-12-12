import { describe, expect, it } from 'vitest';
import { resolveTargetPath, rewriteSourceImports } from '../cli/rewrite';
import type { MasitasConfig } from '../cli/types';

const sampleConfig: MasitasConfig = {
  language: 'tsx',
  paths: {
    components: 'src/ui',
    lib: 'src/utils/masitas',
    styles: 'src/styles',
  },
  css: { autoImport: true },
  registry: 'https://example.com/r',
  installed: {},
};

describe('CLI import & path rewriter', () => {
  it('maps component, lib, and style files to user paths in TS and JS modes', () => {
    const file = {
      path: 'core/button/button.tsx',
      pathJs: 'core/button/button.jsx',
      type: 'component' as const,
      content: '',
    };
    expect(resolveTargetPath('button', file, sampleConfig)).toBe('src/ui/button/button.tsx');
    expect(
      resolveTargetPath('button', file, { ...sampleConfig, language: 'jsx' }),
    ).toBe('src/ui/button/button.jsx');
  });

  it('rewrites canonical lib and cross-component imports to user relative paths', () => {
    const raw = `import { cx } from '../../lib/cx';\nimport { PixelIcon } from '../../pixel-art/pixel-icon/pixel-icon';\nimport './button.css';\n`;
    const rewritten = rewriteSourceImports(raw, 'src/ui/button/button.tsx', sampleConfig);
    expect(rewritten).toContain("from '../../utils/masitas/cx'");
    expect(rewritten).toContain("from '../pixel-icon/pixel-icon'");
    expect(rewritten).toContain("import './button.css';");

    const noCss = rewriteSourceImports(raw, 'src/ui/button/button.tsx', {
      ...sampleConfig,
      css: { autoImport: false },
    });
    expect(noCss).not.toContain("import './button.css';");
  });
});
