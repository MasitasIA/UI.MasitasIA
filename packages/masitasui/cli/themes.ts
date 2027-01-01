export type ThemeCorners = 'sharp' | 'pixel' | 'pixel-lg' | 'pixel-xl' | 'pill' | 'circle';

export interface CliThemePreset {
  id: string;
  label: string;
  primary: readonly [string, string];
  secondary: readonly [string, string];
  accent: readonly [string, string];
  px: number;
}

export const CLI_THEME_PRESETS: readonly CliThemePreset[] = [
  {
    id: 'masitas',
    label: 'Masitas Clásico (Frutilla + Dulce)',
    primary: ['#c92a4b', '#ff5c7a'],
    secondary: ['#e39539', '#f2b35e'],
    accent: ['#2dbe8c', '#55d6a6'],
    px: 2,
  },
  {
    id: 'arcade',
    label: 'Arcade Neón (Uva + Limón)',
    primary: ['#6f3bbf', '#b98cff'],
    secondary: ['#d4a50c', '#ffd93f'],
    accent: ['#2e4cb5', '#84a5ff'],
    px: 3,
  },
  {
    id: 'menta',
    label: 'Menta SaaS (Sobrio)',
    primary: ['#157c5b', '#55d6a6'],
    secondary: ['#2e4cb5', '#84a5ff'],
    accent: ['#c8782a', '#f2b35e'],
    px: 2,
  },
  {
    id: 'gameboy',
    label: 'Portátil Retro (Oliva + Cacao)',
    primary: ['#306230', '#8bac0f'],
    secondary: ['#0f380f', '#9bbc0f'],
    accent: ['#4e7a34', '#c4d97c'],
    px: 3,
  },
] as const;

export function findThemePreset(id: string): CliThemePreset | undefined {
  return CLI_THEME_PRESETS.find((p) => p.id === id.toLowerCase().trim());
}

export function isValidCorners(value: string): value is ThemeCorners {
  return (
    value === 'sharp' ||
    value === 'pixel' ||
    value === 'pixel-lg' ||
    value === 'pixel-xl' ||
    value === 'pill' ||
    value === 'circle'
  );
}

export function buildThemeOverrideCss(options: {
  preset: CliThemePreset;
  px: number;
  corners: ThemeCorners;
}): string {
  const { preset, px, corners } = options;
  const safePx = Number.isFinite(px) && px >= 1 && px <= 6 ? Math.round(px) : preset.px;

  return `/* Generado por \`npx @masitasia/ui theme\` (preset: ${preset.id}, px: ${safePx}px, corners: ${corners}) */
/* Importá este archivo inmediatamente después de tokens.css para no perder tus cambios al actualizar. */

@layer masitas {
  :root {
    --ms-px: ${safePx}px;
    --ms-color-primary: light-dark(${preset.primary[0]}, ${preset.primary[1]});
    --ms-color-secondary: light-dark(${preset.secondary[0]}, ${preset.secondary[1]});
    --ms-color-accent: light-dark(${preset.accent[0]}, ${preset.accent[1]});
    --ms-color-chart-1: var(--ms-color-primary);
    --ms-color-chart-2: var(--ms-color-secondary);
    --ms-color-chart-3: var(--ms-color-accent);
  }
}

/* Sugerencia: aplicá defaultCorners="${corners}" en <MasitasProvider> o data-corners="${corners}" en <html>. */
`;
}
