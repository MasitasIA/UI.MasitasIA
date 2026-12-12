import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { cx } from '../../lib/cx';
import './badge.css';

export type BadgeTone =
  | 'primary'
  | 'secondary'
  | 'accent'
  | 'neutral'
  | 'success'
  | 'warning'
  | 'danger'
  | 'info';

export type BadgeVariant = 'subtle' | 'solid' | 'outline';

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone;
  variant?: BadgeVariant;
  /** Muestra un indicador cuadrado de estado a la izquierda. */
  dot?: boolean;
  icon?: ReactNode;
}

export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(function Badge(
  { tone = 'neutral', variant = 'subtle', dot = false, icon, className, children, ...rest },
  ref,
) {
  return (
    <span
      ref={ref}
      className={cx('ms-badge', `ms-badge--${tone}`, `ms-badge--${variant}`, className)}
      {...rest}
    >
      {dot && <span className="ms-badge__dot" aria-hidden="true" />}
      {icon && <span className="ms-badge__icon">{icon}</span>}
      <span>{children}</span>
    </span>
  );
});
