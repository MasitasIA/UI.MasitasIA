'use client';

import { forwardRef, type CSSProperties, type HTMLAttributes, type ReactNode } from 'react';
import { cx } from '../../lib/cx';
import './pixel-float.css';

export interface PixelFloatProps extends HTMLAttributes<HTMLDivElement> {
  /** Amplitud del desplazamiento en px. */
  amplitude?: number;
  /** Duración del ciclo completo en segundos. */
  duration?: number;
  /** Eje del movimiento escalonado. */
  axis?: 'y' | 'x';
  /** Pausa la flotación al pasar el cursor. */
  pauseOnHover?: boolean;
  /** Desactiva la animación sin desmontar el hijo. */
  disabled?: boolean;
  children: ReactNode;
}

export const PixelFloat = forwardRef<HTMLDivElement, PixelFloatProps>(function PixelFloat(
  {
    amplitude = 6,
    duration = 1.6,
    axis = 'y',
    pauseOnHover = true,
    disabled = false,
    className,
    style,
    children,
    ...rest
  },
  ref,
) {
  const vars = {
    '--ms-float-amp': `${amplitude}px`,
    '--ms-float-dur': `${Math.max(0.4, duration)}s`,
    ...style,
  } as CSSProperties;

  return (
    <div
      ref={ref}
      className={cx(
        'ms-float',
        `ms-float--${axis}`,
        pauseOnHover && 'ms-float--pause-hover',
        disabled && 'ms-float--disabled',
        className,
      )}
      style={vars}
      {...rest}
    >
      {children}
    </div>
  );
});
