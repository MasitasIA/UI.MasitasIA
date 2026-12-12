'use client';

import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { cx } from '../../lib/cx';
import type { ButtonSize, ButtonVariant } from '../button/button';
import '../button/button.css';
import './icon-button.css';

export interface IconButtonProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children' | 'aria-label'> {
  /** Etiqueta accesible obligatoria para describir la acción del botón. */
  label: string;
  icon: ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
}

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
  {
    label,
    icon,
    variant = 'outline',
    size = 'md',
    loading = false,
    disabled,
    type = 'button',
    className,
    ...rest
  },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      aria-label={label}
      title={rest.title ?? label}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cx(
        'ms-btn',
        `ms-btn--${variant}`,
        `ms-btn--${size}`,
        'ms-icon-btn',
        `ms-icon-btn--${size}`,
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
        <span className="ms-btn__icon">{icon}</span>
      )}
    </button>
  );
});
