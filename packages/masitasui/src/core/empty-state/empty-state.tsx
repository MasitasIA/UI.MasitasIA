import type { HTMLAttributes, ReactNode } from 'react';
import { cornerClasses, type CornerStyle, type PixelBorderStyle } from '../../lib/corners';
import { cx } from '../../lib/cx';
import { PixelIcon } from '../../pixel-art/pixel-icon/pixel-icon';
import './empty-state.css';

export interface EmptyStateProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** Título principal del estado vacío. */
  title: ReactNode;
  /** Descripción breve o sugerencia de siguiente paso. */
  description?: ReactNode;
  /** Icono o ilustración pixel art personalizada. */
  icon?: ReactNode;
  /** Acción principal (p. ej. un Button). */
  action?: ReactNode;
  /** Acción secundaria opcional. */
  secondaryAction?: ReactNode;
  size?: 'sm' | 'md' | 'lg';
  tone?: 'neutral' | 'primary' | 'info';
  /** Usa borde discontinuo pixelado en lugar de sólido. */
  dashed?: boolean;
  corners?: CornerStyle;
  borderStyle?: PixelBorderStyle;
}

export function EmptyState({
  title,
  description,
  icon,
  action,
  secondaryAction,
  size = 'md',
  tone = 'neutral',
  dashed = true,
  corners,
  borderStyle,
  className,
  children,
  ...rest
}: EmptyStateProps) {
  return (
    <div
      className={cx(
        'ms-empty',
        `ms-empty--${size}`,
        `ms-empty--${tone}`,
        dashed && 'ms-empty--dashed',
        cornerClasses(corners, borderStyle),
        className,
      )}
      {...rest}
    >
      <div className="ms-empty__icon" aria-hidden="true">
        {icon ?? <PixelIcon name="sparkles" size={size === 'sm' ? 20 : size === 'lg' ? 32 : 24} />}
      </div>
      <div className="ms-empty__body">
        <div className="ms-empty__title">{title}</div>
        {description && <p className="ms-empty__desc">{description}</p>}
        {children}
      </div>
      {(action || secondaryAction) && (
        <div className="ms-empty__actions">
          {action}
          {secondaryAction}
        </div>
      )}
    </div>
  );
}
