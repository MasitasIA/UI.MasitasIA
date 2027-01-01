import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import type { CornerStyle, PixelBorderStyle } from '../../lib/corners';
import { cx } from '../../lib/cx';
import { PixelPanel } from '../../layouts/pixel-panel/pixel-panel';
import { PixelIcon } from '../../pixel-art/pixel-icon/pixel-icon';
import './stat-card.css';

export interface StatCardProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  label: ReactNode;
  value: ReactNode;
  delta?: string;
  trend?: 'up' | 'down' | 'neutral';
  hint?: ReactNode;
  icon?: ReactNode;
  footer?: ReactNode;
  corners?: CornerStyle;
  borderStyle?: PixelBorderStyle;
}

export const StatCard = forwardRef<HTMLDivElement, StatCardProps>(function StatCard(
  {
    label,
    value,
    delta,
    trend = 'neutral',
    hint,
    icon,
    footer,
    corners,
    borderStyle,
    className,
    ...rest
  },
  ref,
) {
  return (
    <PixelPanel
      ref={ref}
      rivets
      corners={corners}
      borderStyle={borderStyle}
      className={cx('ms-stat', className)}
      {...rest}
    >
      <div className="ms-stat__top">
        <span className="ms-stat__label">{label}</span>
        {icon && <span className="ms-stat__icon">{icon}</span>}
      </div>
      <div className="ms-stat__value">{value}</div>
      {(delta || hint) && (
        <div className="ms-stat__meta">
          {delta && (
            <span className={cx('ms-stat__delta', `ms-stat__delta--${trend}`)}>
              {trend === 'up' && <PixelIcon name="arrow-up" size={12} />}
              {trend === 'down' && <PixelIcon name="arrow-down" size={12} />}
              <span>{delta}</span>
            </span>
          )}
          {hint && <span className="ms-stat__hint">{hint}</span>}
        </div>
      )}
      {footer && <div className="ms-stat__footer">{footer}</div>}
    </PixelPanel>
  );
});
