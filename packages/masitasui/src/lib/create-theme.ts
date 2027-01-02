import { scales, semanticColors, type ColorPair, type SemanticColor } from './design-tokens';

export type ThemeVars = Record<`--ms-${string}`, string>;

export type SpaceScaleKey = keyof typeof scales.space;

export interface ThemeOptions {
  /**
   * Colores semánticos a reemplazar. Un string aplica el mismo valor en ambos modos;
   * una tupla `[claro, oscuro]` define cada modo por separado.
   */
  colors?: Partial<Record<SemanticColor, string | ColorPair>>;
  /** Tamaño del pixel base (bordes, sombras, escalones). Número = px. */
  px?: number | string;
  /** Grosor de borde base (`--ms-border-width`). Por defecto hereda `--ms-px`. */
  borderWidth?: number | string;
  /** Familias tipográficas (`display`, `body`, `mono`). */
  fonts?: Partial<Record<'display' | 'body' | 'mono', string>>;
  /**
   * Escala de espaciado: un número actúa como multiplicador sobre `--ms-space-1..12`
   * (ej. `0.85` compacto, `1.15` amplio), o un objeto con overrides puntuales.
   */
  spacing?: number | Partial<Record<SpaceScaleKey, string>>;
  /** Sombras pixel art (`sm`, `md`, `lg`) personalizadas. */
  shadows?: Partial<Record<'sm' | 'md' | 'lg', string>>;
  /** Ancho y desplazamiento del anillo de foco (`--ms-focus-width` / `--ms-focus-offset`). */
  focus?: {
    width?: number | string;
    offset?: number | string;
  };
}

function toPx(val: number | string): string {
  return typeof val === 'number' ? `${val}px` : val;
}

/**
 * Genera las variables CSS de un tema propio.
 * Aplicalas sobre `:root` o sobre un elemento con `data-theme` (ver `ThemeProvider`).
 *
 * @example
 * const theme = createTheme({ colors: { primary: ['#0b7a75', '#5ee0d8'] }, px: 3, spacing: 1.1 });
 */
export function createTheme(options: ThemeOptions = {}): ThemeVars {
  const vars: ThemeVars = {};
  for (const [name, value] of Object.entries(options.colors ?? {})) {
    if (!(name in semanticColors) || value === undefined) continue;
    const [light, dark] = typeof value === 'string' ? [value, value] : value;
    vars[`--ms-${name}-light`] = light;
    vars[`--ms-${name}-dark`] = dark;
  }
  if (options.px !== undefined) {
    vars['--ms-px'] = toPx(options.px);
  }
  if (options.borderWidth !== undefined) {
    vars['--ms-border-width'] = toPx(options.borderWidth);
  }
  for (const [key, value] of Object.entries(options.fonts ?? {})) {
    if (value) vars[`--ms-font-${key}`] = value;
  }
  if (typeof options.spacing === 'number' && Number.isFinite(options.spacing) && options.spacing > 0) {
    for (const [key, raw] of Object.entries(scales.space)) {
      if (key === '0') continue;
      const numeric = Number.parseFloat(raw);
      if (Number.isFinite(numeric)) {
        vars[`--ms-space-${key}`] = `${Math.round(numeric * options.spacing)}px`;
      }
    }
  } else if (options.spacing && typeof options.spacing === 'object') {
    for (const [key, value] of Object.entries(options.spacing)) {
      if (value !== undefined) vars[`--ms-space-${key}`] = value;
    }
  }
  for (const [key, value] of Object.entries(options.shadows ?? {})) {
    if (value) vars[`--ms-shadow-${key}`] = value;
  }
  if (options.focus?.width !== undefined) {
    vars['--ms-focus-width'] = toPx(options.focus.width);
  }
  if (options.focus?.offset !== undefined) {
    vars['--ms-focus-offset'] = toPx(options.focus.offset);
  }
  return vars;
}

/** Serializa un tema como regla CSS, útil para generar una hoja de estilos estática. */
export function themeToCss(selector: string, vars: ThemeVars): string {
  const body = Object.entries(vars)
    .map(([key, value]) => `  ${key}: ${value};`)
    .join('\n');
  return `${selector} {\n${body}\n}\n`;
}
