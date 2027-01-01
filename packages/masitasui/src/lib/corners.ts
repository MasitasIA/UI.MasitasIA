export type CornerStyle =
  | 'sharp'
  | 'pixel'
  | 'pixel-lg'
  | 'pixel-xl'
  | 'pill'
  | 'circle';

export type PixelBorderStyle = 'solid' | 'bevel' | 'double' | 'dashed' | 'none';

export type CornersScope = 'buttons' | 'all';

export const CORNER_STYLES: readonly CornerStyle[] = [
  'sharp',
  'pixel',
  'pixel-lg',
  'pixel-xl',
  'pill',
  'circle',
] as const;

export const PIXEL_BORDER_STYLES: readonly PixelBorderStyle[] = [
  'solid',
  'bevel',
  'double',
  'dashed',
  'none',
] as const;

export function isCornerStyle(value: unknown): value is CornerStyle {
  return (
    value === 'sharp' ||
    value === 'pixel' ||
    value === 'pixel-lg' ||
    value === 'pixel-xl' ||
    value === 'pill' ||
    value === 'circle'
  );
}

export function isPixelBorderStyle(value: unknown): value is PixelBorderStyle {
  return (
    value === 'solid' ||
    value === 'bevel' ||
    value === 'double' ||
    value === 'dashed' ||
    value === 'none'
  );
}

/**
 * Devuelve las clases CSS utilitarias correspondientes a `corners` y `borderStyle`.
 * Permite combinar la prop nativa de cada componente con `cx(...)` de forma uniforme.
 */
export function cornerClasses(
  corners?: CornerStyle,
  borderStyle?: PixelBorderStyle,
): string {
  const parts: string[] = [];
  if (corners) parts.push(`ms-corners-${corners}`);
  if (borderStyle && borderStyle !== 'solid') parts.push(`ms-border-${borderStyle}`);
  return parts.join(' ');
}
