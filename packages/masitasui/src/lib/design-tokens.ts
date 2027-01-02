/**
 * Tokens de diseño de MasitasUI: paleta, colores semánticos y escalas.
 * Es la fuente de verdad de `tokens.css` (generado) y de `createTheme()`.
 */

export const palette = {
  crema: {
    50: '#fffbf3',
    100: '#fff4de',
    200: '#f7e6c4',
    300: '#ead3a8',
    400: '#cdb48a',
    500: '#a8906b',
    600: '#7f6b4f',
    700: '#5a4b38',
    800: '#3b3126',
    900: '#241d17',
  },
  choco: {
    50: '#f6eeea',
    100: '#e6d3ca',
    200: '#c9a797',
    300: '#a87b66',
    400: '#87573f',
    500: '#6b3f2a',
    600: '#573224',
    700: '#45271d',
    800: '#2f1b14',
    900: '#1e110c',
    950: '#140b08',
  },
  frutilla: {
    50: '#fff0f2',
    100: '#ffdce2',
    200: '#ffb8c4',
    300: '#ff8da1',
    400: '#ff5c7a',
    500: '#e83a5c',
    600: '#c92a4b',
    700: '#a01f3b',
    800: '#78172d',
    900: '#4f0f1e',
  },
  dulce: {
    50: '#fff6ea',
    100: '#fde8c8',
    200: '#f9d094',
    300: '#f2b35e',
    400: '#e39539',
    500: '#c8782a',
    600: '#a35e1f',
    700: '#7d4718',
    800: '#583212',
    900: '#3a210c',
  },
  menta: {
    50: '#e9fbf4',
    100: '#c6f4e2',
    200: '#8fe8c6',
    300: '#55d6a6',
    400: '#2dbe8c',
    500: '#1c9c72',
    600: '#157c5b',
    700: '#116047',
    800: '#0c4433',
    900: '#072a20',
  },
  limon: {
    50: '#fffbe5',
    100: '#fff3b8',
    200: '#ffe77a',
    300: '#ffd93f',
    400: '#f5c518',
    500: '#d4a50c',
    600: '#a88108',
    700: '#7c5f06',
    800: '#574204',
    900: '#332702',
  },
  arandano: {
    50: '#eef3ff',
    100: '#d8e3ff',
    200: '#b0c6ff',
    300: '#84a5ff',
    400: '#5a82f5',
    500: '#3d63db',
    600: '#2e4cb5',
    700: '#24398a',
    800: '#1a2961',
    900: '#10193b',
  },
  uva: {
    50: '#f5eeff',
    100: '#e8d9ff',
    200: '#d1b3ff',
    300: '#b98cff',
    400: '#a06bf5',
    500: '#8a4fe0',
    600: '#6f3bbf',
    700: '#5a2c9e',
    800: '#40206f',
    900: '#2e1552',
  },
  tomate: {
    50: '#fff1eb',
    100: '#ffdccc',
    200: '#ffb899',
    300: '#ff8e61',
    400: '#f56a35',
    500: '#dc4f1b',
    600: '#c2410c',
    700: '#9a330a',
    800: '#712507',
    900: '#4a1804',
  },
} as const;

const p = palette;

/** Par [modo claro, modo oscuro] de un color semántico. */
export type ColorPair = readonly [light: string, dark: string];

/**
 * Colores semánticos. Los componentes solo usan estos tokens (`--ms-color-*`).
 * Los contrastes texto/fondo cumplen WCAG AA en ambos modos.
 */
export const semanticColors = {
  bg: [p.crema[50], '#17100d'],
  'bg-subtle': [p.crema[100], '#1e1511'],
  surface: ['#fffdf8', '#221813'],
  'surface-raised': ['#ffffff', '#2c201a'],
  'surface-sunken': [p.crema[100], '#120c09'],
  text: [p.choco[900], p.crema[100]],
  'text-muted': [p.choco[400], p.crema[400]],
  'text-inverse': [p.crema[50], p.choco[900]],
  border: [p.choco[800], p.crema[600]],
  'border-muted': [p.crema[300], p.crema[800]],
  shadow: [p.choco[800], '#000000'],
  focus: [p.arandano[500], p.arandano[300]],
  overlay: ['rgb(30 17 12 / 0.55)', 'rgb(0 0 0 / 0.7)'],

  primary: [p.frutilla[600], p.frutilla[400]],
  'primary-hover': [p.frutilla[700], p.frutilla[300]],
  'primary-active': [p.frutilla[800], p.frutilla[200]],
  'primary-contrast': ['#ffffff', p.choco[950]],
  'primary-subtle': [p.frutilla[50], p.frutilla[900]],
  'primary-text': [p.frutilla[700], p.frutilla[300]],

  secondary: [p.dulce[400], p.dulce[300]],
  'secondary-hover': [p.dulce[500], p.dulce[200]],
  'secondary-active': [p.dulce[600], p.dulce[100]],
  'secondary-contrast': [p.choco[900], p.choco[950]],
  'secondary-subtle': [p.dulce[50], p.dulce[900]],
  'secondary-text': [p.dulce[700], p.dulce[200]],

  accent: [p.menta[400], p.menta[300]],
  'accent-hover': [p.menta[500], p.menta[200]],
  'accent-active': [p.menta[600], p.menta[100]],
  'accent-contrast': [p.choco[900], p.choco[950]],
  'accent-subtle': [p.menta[50], p.menta[900]],
  'accent-text': [p.menta[700], p.menta[200]],

  neutral: [p.crema[200], p.crema[800]],
  'neutral-hover': [p.crema[300], p.crema[700]],
  'neutral-active': [p.crema[400], p.crema[600]],
  'neutral-contrast': [p.choco[900], p.crema[100]],
  'neutral-subtle': [p.crema[100], p.crema[900]],
  'neutral-text': [p.choco[600], p.crema[300]],

  success: [p.menta[600], p.menta[400]],
  'success-contrast': ['#ffffff', p.choco[950]],
  'success-subtle': [p.menta[50], p.menta[900]],
  'success-text': [p.menta[700], p.menta[300]],

  warning: [p.limon[400], p.limon[300]],
  'warning-contrast': [p.choco[900], p.choco[950]],
  'warning-subtle': [p.limon[50], p.limon[900]],
  'warning-text': [p.limon[700], p.limon[200]],

  danger: [p.tomate[600], p.tomate[400]],
  'danger-hover': [p.tomate[700], p.tomate[300]],
  'danger-contrast': ['#ffffff', p.choco[950]],
  'danger-subtle': [p.tomate[50], p.tomate[900]],
  'danger-text': [p.tomate[700], p.tomate[300]],

  info: [p.arandano[600], p.arandano[300]],
  'info-contrast': ['#ffffff', p.choco[950]],
  'info-subtle': [p.arandano[50], p.arandano[900]],
  'info-text': [p.arandano[700], p.arandano[200]],

  'chart-1': [p.frutilla[600], p.frutilla[400]],
  'chart-2': [p.dulce[500], p.dulce[300]],
  'chart-3': [p.menta[500], p.menta[300]],
  'chart-4': [p.arandano[500], p.arandano[300]],
  'chart-5': [p.uva[500], p.uva[300]],
  'chart-6': [p.limon[500], p.limon[300]],
} as const satisfies Record<string, ColorPair>;

export type SemanticColor = keyof typeof semanticColors;

/** Tokens que no dependen del modo de color. */
export const scales = {
  px: '2px',
  space: {
    0: '0',
    1: '4px',
    2: '8px',
    3: '12px',
    4: '16px',
    5: '20px',
    6: '24px',
    7: '32px',
    8: '40px',
    9: '48px',
    10: '64px',
    11: '80px',
    12: '96px',
  },
  font: {
    display: "'Masitas Pixel', 'Courier New', ui-monospace, monospace",
    body: "'Quicksand', system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif",
    mono: "ui-monospace, 'Cascadia Code', 'SF Mono', Menlo, Consolas, monospace",
  },
  text: {
    xs: '0.75rem',
    sm: '0.875rem',
    md: '1rem',
    lg: '1.125rem',
    xl: '1.375rem',
    '2xl': '1.75rem',
    '3xl': '2.25rem',
    '4xl': '3rem',
  },
  leading: {
    tight: '1.2',
    normal: '1.55',
  },
  duration: {
    fast: '90ms',
    base: '160ms',
    slow: '280ms',
  },
  ease: {
    out: 'cubic-bezier(0.2, 0.8, 0.2, 1)',
    steps: 'steps(4, jump-end)',
  },
  z: {
    dropdown: '1000',
    sticky: '1100',
    overlay: '1200',
    toast: '1300',
    tooltip: '1400',
  },
} as const;
