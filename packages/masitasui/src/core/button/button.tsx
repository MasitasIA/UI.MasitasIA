'use client';

import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { cornerClasses, type CornerStyle, type PixelBorderStyle } from '../../lib/corners';
import { cx } from '../../lib/cx';
import './button.css';

export type ButtonVariant = 'primary' | 'secondary' | 'accent' | 'outline' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';
export type ButtonCorners = CornerStyle;

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Geometría de esquinas: rectas, escalonadas pixel art, cápsula o círculo. */
  corners?: ButtonCorners;
  /** Estilo del contorno: clásico, bisel 3D retro, doble marco, punteado o sin borde. */
  borderStyle?: PixelBorderStyle;
  /** Ocupa el 100% del ancho disponible. */
  fullWidth?: boolean;
  /** Muestra indicador pixelado de carga e inhibe pulsaciones repetidas. */
  loading?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = 'primary',
    size = 'md',
    corners,
    borderStyle,
    fullWidth = false,
    loading = false,
    leftIcon,
    rightIcon,
    disabled,
    type = 'button',
    className,
    children,
    ...rest
  },
  ref,
) {
  const isDisabled = disabled || loading;

  return (
    <button
      ref={ref}
      type={type}
      disabled={isDisabled}
      aria-busy={loading || undefined}
      className={cx(
        'ms-btn',
        `ms-btn--${variant}`,
        `ms-btn--${size}`,
        cornerClasses(corners, borderStyle),
        fullWidth && 'ms-btn--full',
        loading && 'ms-btn--loading',
        className,
      )}
      {...rest}
    >
      {loading ? (
        <span className="ms-btn__loader" aria-hidden="true">
          <span />
          <span />
          <span />
        </span>
      ) : (
        leftIcon && <span className="ms-btn__icon">{leftIcon}</span>
      )}
      {children !== undefined && <span className="ms-btn__label">{children}</span>}
      {!loading && rightIcon && <span className="ms-btn__icon">{rightIcon}</span>}
    </button>
  );
});
