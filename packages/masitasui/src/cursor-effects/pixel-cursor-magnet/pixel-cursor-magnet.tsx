'use client';

import { forwardRef, useRef, useState, type HTMLAttributes, type PointerEvent, type ReactNode } from 'react';
import { composeRefs } from '../../lib/compose-refs';
import { cx } from '../../lib/cx';
import { useReducedMotion } from '../../lib/use-reduced-motion';
import './pixel-cursor-magnet.css';

export interface PixelCursorMagnetProps extends HTMLAttributes<HTMLDivElement> {
  /** Intensidad de atracción (0.1 sutil a 0.8 marcada). */
  strength?: number;
  /** Desplazamiento máximo en px respecto al centro. */
  maxOffset?: number;
  /** Cuantiza el desplazamiento en pasos pixel art discretos. */
  stepped?: boolean;
  /** Tamaño de cada paso en px cuando `stepped` está activo. */
  stepSize?: number;
  enableOnTouch?: boolean;
  disabled?: boolean;
  children: ReactNode;
}

export const PixelCursorMagnet = forwardRef<HTMLDivElement, PixelCursorMagnetProps>(
  function PixelCursorMagnet(
    {
      strength = 0.35,
      maxOffset = 18,
      stepped = true,
      stepSize = 2,
      enableOnTouch = false,
      disabled = false,
      className,
      children,
      onPointerMove,
      onPointerLeave,
      ...rest
    },
    forwardedRef,
  ) {
    const hostRef = useRef<HTMLDivElement | null>(null);
    const reducedMotion = useReducedMotion();
    const [offset, setOffset] = useState({ x: 0, y: 0 });

    const handleMove = (e: PointerEvent<HTMLDivElement>) => {
      onPointerMove?.(e);
      if (disabled || reducedMotion) return;
      if (!enableOnTouch && e.pointerType === 'touch') return;
      const host = hostRef.current;
      if (!host) return;
      const rect = host.getBoundingClientRect();
      const relX = e.clientX - (rect.left + rect.width / 2);
      const relY = e.clientY - (rect.top + rect.height / 2);
      const clampedX = Math.max(-maxOffset, Math.min(maxOffset, relX * strength));
      const clampedY = Math.max(-maxOffset, Math.min(maxOffset, relY * strength));
      const step = Math.max(1, stepSize);
      const x = stepped ? Math.round(clampedX / step) * step : clampedX;
      const y = stepped ? Math.round(clampedY / step) * step : clampedY;
      setOffset({ x, y });
    };

    const handleLeave = (e: PointerEvent<HTMLDivElement>) => {
      onPointerLeave?.(e);
      setOffset({ x: 0, y: 0 });
    };

    return (
      <div
        ref={composeRefs(hostRef, forwardedRef)}
        className={cx('ms-cursor-magnet', className)}
        onPointerMove={handleMove}
        onPointerLeave={handleLeave}
        {...rest}
      >
        <div
          className="ms-cursor-magnet__inner"
          style={{
            transform:
              disabled || reducedMotion
                ? undefined
                : `translate3d(${offset.x}px, ${offset.y}px, 0)`,
          }}
        >
          {children}
        </div>
      </div>
    );
  },
);
