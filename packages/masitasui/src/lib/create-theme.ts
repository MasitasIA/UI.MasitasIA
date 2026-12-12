import { semanticColors, type ColorPair, type SemanticColor } from './design-tokens';

export type ThemeVars = Record<`--ms-${string}`, string>;

export interface ThemeOptions {
  /**
   * Colores semánticos a reemplazar. Un string aplica el mismo valor en ambos modos;
   * una tupla `[claro, oscuro]` define cada modo por separado.
   */
  colors?: Partial<Record<SemanticColor, string | ColorPair>>;
  /** Tamaño del pixel base (bordes, sombras, escalones). Número = px. */
  px?: number | string;
  fonts?: Partial<Record<'display' | 'body' | 'mono', string>>;
}

/**
 * Genera las variables CSS de un tema propio.
 * Aplicalas sobre `:root` o sobre un elemento con `data-theme` (ver `ThemeProvider`).
 *
 * @example
 * const theme = createTheme({ colors: { primary: ['#0b7a75', '#5ee0d8'] }, px: 3 });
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
    vars['--ms-px'] = typeof options.px === 'number' ? `${options.px}px` : options.px;
  }
  for (const [key, value] of Object.entries(options.fonts ?? {})) {
    if (value) vars[`--ms-font-${key}`] = value;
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
