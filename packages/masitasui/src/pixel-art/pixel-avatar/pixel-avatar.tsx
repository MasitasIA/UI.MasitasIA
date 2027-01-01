import type { SVGProps } from 'react';
import { cornerClasses, type CornerStyle, type PixelBorderStyle } from '../../lib/corners';
import { cx } from '../../lib/cx';
import { matrixToPath } from '../../lib/pixel-matrix';
import './pixel-avatar.css';

export interface PixelAvatarProps extends Omit<SVGProps<SVGSVGElement>, 'children'> {
  /** Texto semilla para generar un retrato simétrico determinista de 7×7. */
  seed: string;
  size?: number;
  label?: string;
  corners?: CornerStyle;
  borderStyle?: PixelBorderStyle;
}

const PALETTES: ReadonlyArray<readonly [bg: string, fg: string, accent: string]> = [
  ['#fff0f2', '#c92a4b', '#e39539'],
  ['#fff6ea', '#a35e1f', '#2dbe8c'],
  ['#e9fbf4', '#157c5b', '#ff5c7a'],
  ['#eef3ff', '#2e4cb5', '#f5c518'],
  ['#f5eeff', '#6f3bbf', '#2dbe8c'],
];

function fnv1a(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function buildAvatarMatrices(seed: string): { primary: string[]; secondary: string[] } {
  let bits = fnv1a(seed || 'masita');
  const primary: string[] = [];
  const secondary: string[] = [];

  for (let y = 0; y < 7; y += 1) {
    const leftP: string[] = [];
    const leftS: string[] = [];
    for (let x = 0; x < 4; x += 1) {
      const v = bits & 3;
      bits = ((bits >>> 2) | (bits << 30)) ^ (y * 31 + x * 17);
      leftP.push(v === 1 || v === 2 ? '#' : '.');
      leftS.push(v === 3 ? '#' : '.');
    }
    const mirror = (arr: string[]) => [
      arr[0]!,
      arr[1]!,
      arr[2]!,
      arr[3]!,
      arr[2]!,
      arr[1]!,
      arr[0]!,
    ].join('');
    primary.push(mirror(leftP));
    secondary.push(mirror(leftS));
  }
  return { primary, secondary };
}

export function PixelAvatar({
  seed,
  size = 44,
  label,
  corners,
  borderStyle,
  className,
  ...rest
}: PixelAvatarProps) {
  const hash = fnv1a(seed);
  const [bg, fg, accent] = PALETTES[hash % PALETTES.length]!;
  const { primary, secondary } = buildAvatarMatrices(seed);
  const d1 = matrixToPath(primary);
  const d2 = matrixToPath(secondary);

  const svg = (
    <svg
      viewBox="0 0 9 9"
      width={size}
      height={size}
      shapeRendering="crispEdges"
      role="img"
      aria-label={label ?? `Avatar pixelado de ${seed}`}
      className={cx('ms-pavatar', !corners && !borderStyle && className)}
      {...rest}
    >
      <rect width="9" height="9" fill={bg} />
      <g transform="translate(1 1)">
        {d1 && <path d={d1} fill={fg} />}
        {d2 && <path d={d2} fill={accent} />}
      </g>
    </svg>
  );

  if (!corners && !borderStyle) return svg;

  return (
    <span
      className={cx('ms-pavatar-wrap', cornerClasses(corners, borderStyle), className)}
      style={{ display: 'inline-flex', width: size, height: size, overflow: 'hidden' }}
    >
      {svg}
    </span>
  );
}
