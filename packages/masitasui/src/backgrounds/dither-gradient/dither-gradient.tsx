'use client';

import { useId, type HTMLAttributes } from 'react';
import { cx } from '../../lib/cx';
import './dither-gradient.css';

export interface DitherGradientProps extends HTMLAttributes<HTMLDivElement> {
  fromColor?: string;
  toColor?: string;
  pixelSize?: number;
}

const BAYER_4X4 = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
] as const;

function buildBayerPath(threshold: number): string {
  let d = '';
  for (let y = 0; y < 4; y += 1) {
    for (let x = 0; x < 4; x += 1) {
      if ((BAYER_4X4[y]?.[x] ?? 0) < threshold) {
        d += `M${x} ${y}h1v1h-1z`;
      }
    }
  }
  return d;
}

const BAND_THRESHOLDS = [0, 2, 5, 8, 11, 14, 16] as const;

export function DitherGradient({
  fromColor = 'var(--ms-color-primary-subtle)',
  toColor = 'var(--ms-color-secondary-subtle)',
  pixelSize = 4,
  className,
  children,
  ...rest
}: DitherGradientProps) {
  const uid = useId().replace(/:/g, '');
  const tile = 4 * pixelSize;

  return (
    <div className={cx('ms-dither', className)} {...rest}>
      <svg
        aria-hidden="true"
        preserveAspectRatio="none"
        className="ms-dither__svg"
      >
        <defs>
          {BAND_THRESHOLDS.map((t, idx) => (
            <pattern
              key={t}
              id={`ms-dither-${uid}-${idx}`}
              width={tile}
              height={tile}
              patternUnits="userSpaceOnUse"
            >
              <rect width={tile} height={tile} fill={fromColor} />
              {t > 0 && (
                <path
                  d={buildBayerPath(t)}
                  fill={toColor}
                  transform={`scale(${pixelSize})`}
                  shapeRendering="crispEdges"
                />
              )}
            </pattern>
          ))}
        </defs>
        {BAND_THRESHOLDS.map((_, idx) => {
          const bandH = 100 / BAND_THRESHOLDS.length;
          return (
            <rect
              key={idx}
              x="0"
              y={`${idx * bandH}%`}
              width="100%"
              height={`${bandH + 0.4}%`}
              fill={`url(#ms-dither-${uid}-${idx})`}
            />
          );
        })}
      </svg>
      <div className="ms-dither__content">{children}</div>
    </div>
  );
}
