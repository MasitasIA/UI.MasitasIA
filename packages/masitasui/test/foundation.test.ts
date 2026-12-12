import { describe, expect, it } from 'vitest';
import { cx } from '../src/lib/cx';
import { createTheme, themeToCss } from '../src/lib/create-theme';
import { matrixSize, matrixToLayers, matrixToPath, mirrorMatrix, rotateMatrix } from '../src/lib/pixel-matrix';

describe('base utilities', () => {
  it('joins class names ignoring falsy values', () => {
    expect(cx('ms-btn', false, undefined, null, 0, 'ms-btn--primary')).toBe('ms-btn ms-btn--primary');
  });

  it('generates custom theme CSS variables and stylesheet rules', () => {
    const vars = createTheme({
      colors: { primary: ['#112233', '#aabbcc'], accent: '#00cc88' },
      px: 3,
      fonts: { display: 'Silkscreen' },
    });
    expect(vars['--ms-primary-light']).toBe('#112233');
    expect(vars['--ms-primary-dark']).toBe('#aabbcc');
    expect(vars['--ms-accent-light']).toBe('#00cc88');
    expect(vars['--ms-accent-dark']).toBe('#00cc88');
    expect(vars['--ms-px']).toBe('3px');
    expect(themeToCss('[data-theme="custom"]', vars)).toContain('--ms-px: 3px;');
  });

  it('converts pixel matrices to compact SVG paths and transforms them', () => {
    const icon = ['.##.', '#..#', '.##.'];
    expect(matrixSize(icon)).toEqual({ width: 4, height: 3 });
    expect(matrixToPath(icon)).toBe('M1 0h2v1h-2zM0 1h1v1h-1zM3 1h1v1h-1zM1 2h2v1h-2z');

    const multi = ['AB', 'BA'];
    const layers = matrixToLayers(multi, { A: '#f00', B: '#0f0' });
    expect(layers).toHaveLength(2);
    expect(mirrorMatrix(['#..'])).toEqual(['..#']);
    expect(rotateMatrix(['#.', '..'])).toEqual(['.#', '..']);
  });
});
