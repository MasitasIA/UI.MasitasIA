'use client';

import { forwardRef, useId, useRef, useState, type CSSProperties, type HTMLAttributes, type PointerEvent, type ReactNode } from 'react';
import { composeRefs } from '../../lib/compose-refs';
import { cx } from '../../lib/cx';
import { useReducedMotion } from '../../lib/use-reduced-motion';
import './pixel-grid-pattern.css';

export type PixelGridPatternVariant = 'dots' | 'grid' | 'cross' | 'isometric';

export interface PixelGridPatternProps extends HTMLAttributes<HTMLDivElement> {
  /** Patrón geométrico pixel art de fondo. */
  variant?: PixelGridPatternVariant;
  /** Tamaño de cada celda en px. */
  cellSize?: number;
  /** Color de la trama (admite tokens `--ms-*`). */
  color?: string;
  /** Opacidad de la trama base (0.05 a 0.9). */
  opacity?: number;
  /** Activa un resplandor interactivo sutil que sigue al cursor sobre la grilla. */
  interactive?: boolean;
  /** Color del resplandor interactivo. */
  glowColor?: string;
  children?: ReactNode;
}

export const PixelGridPattern = forwardRef<HTMLDivElement, PixelGridPatternProps>(
  function PixelGridPattern(
    {
      variant = 'grid',
      cellSize = 24,
      color = 'var(--ms-color-border-muted)',
      opacity = 0.55,
      interactive = true,
      glowColor = 'var(--ms-color-primary)',
      className,
      style,
      children,
      onPointerMove,
      onPointerLeave,
      ...rest
    },
    forwardedRef,
  ) {
    const patternId = useId().replace(/:/g, '');
    const hostRef = useRef<HTMLDivElement | null>(null);
    const reducedMotion = useReducedMotion();
    const [spot, setSpot] = useState<{ x: number; y: number; active: boolean }>({
      x: 0,
      y: 0,
      active: false,
    });

    const safeCell = Math.max(8, Math.min(80, cellSize));
    const safeOp = Math.max(0.05, Math.min(1, opacity));

    const handleMove = (e: PointerEvent<HTMLDivElement>) => {
      onPointerMove?.(e);
      if (!interactive || reducedMotion) return;
      const host = hostRef.current;
      if (!host) return;
      const rect = host.getBoundingClientRect();
      setSpot({ x: e.clientX - rect.left, y: e.clientY - rect.top, active: true });
    };

    const handleLeave = (e: PointerEvent<HTMLDivElement>) => {
      onPointerLeave?.(e);
      setSpot((prev) => ({ ...prev, active: false }));
    };

    const vars = {
      '--ms-pgrid-glow': glowColor,
      '--ms-pgrid-x': `${Math.round(spot.x)}px`,
      '--ms-pgrid-y': `${Math.round(spot.y)}px`,
      ...style,
    } as CSSProperties;

    return (
      <div
        ref={composeRefs(hostRef, forwardedRef)}
        className={cx('ms-pgrid-bg', spot.active && interactive && 'ms-pgrid-bg--active', className)}
        style={vars}
        onPointerMove={handleMove}
        onPointerLeave={handleLeave}
        {...rest}
      >
        <svg className="ms-pgrid-bg__svg" aria-hidden="true" width="100%" height="100%">
          <defs>
            <pattern
              id={`ms-pgrid-${patternId}`}
              width={safeCell}
              height={safeCell}
              patternUnits="userSpaceOnUse"
            >
              {variant === 'dots' && (
                <rect x={0} y={0} width={2} height={2} fill={color} fillOpacity={safeOp} />
              )}
              {variant === 'grid' && (
                <path
                  d={`M ${safeCell} 0 L 0 0 0 ${safeCell}`}
                  fill="none"
                  stroke={color}
                  strokeOpacity={safeOp}
                  strokeWidth={1}
                />
              )}
              {variant === 'cross' && (
                <path
                  d={`M ${safeCell / 2 - 3} ${safeCell / 2} H ${safeCell / 2 + 3} M ${safeCell / 2} ${safeCell / 2 - 3} V ${safeCell / 2 + 3}`}
                  fill="none"
                  stroke={color}
                  strokeOpacity={safeOp}
                  strokeWidth={2}
                />
              )}
              {variant === 'isometric' && (
                <path
                  d={`M 0 ${safeCell / 2} L ${safeCell / 2} 0 L ${safeCell} ${safeCell / 2} L ${safeCell / 2} ${safeCell} Z`}
                  fill="none"
                  stroke={color}
                  strokeOpacity={safeOp}
                  strokeWidth={1}
                />
              )}
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill={`url(#ms-pgrid-${patternId})`} />
        </svg>
        {interactive && !reducedMotion && (
          <div className="ms-pgrid-bg__glow" aria-hidden="true" />
        )}
        <div className="ms-pgrid-bg__content">{children}</div>
      </div>
    );
  },
);
