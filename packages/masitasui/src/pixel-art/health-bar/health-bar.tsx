import type { HTMLAttributes } from 'react';
import { cx } from '../../lib/cx';
import { PixelIcon } from '../pixel-icon/pixel-icon';
import './health-bar.css';

export interface HealthBarProps extends HTMLAttributes<HTMLDivElement> {
  value: number;
  max?: number;
  variant?: 'hearts' | 'segments';
  label?: string;
}

export function HealthBar({
  value,
  max = 5,
  variant = 'hearts',
  label = 'Salud',
  className,
  ...rest
}: HealthBarProps) {
  const safeMax = Math.max(1, Math.min(20, Math.round(max)));
  const clamped = Math.max(0, Math.min(safeMax, Math.round(value)));

  return (
    <div
      role="meter"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={safeMax}
      aria-valuenow={clamped}
      className={cx('ms-hbar', `ms-hbar--${variant}`, className)}
      {...rest}
    >
      {Array.from({ length: safeMax }, (_, idx) => {
        const filled = idx < clamped;
        return variant === 'hearts' ? (
          <span
            key={idx}
            className={cx('ms-hbar__heart', filled && 'ms-hbar__heart--full')}
            aria-hidden="true"
          >
            <PixelIcon name="heart" size={20} />
          </span>
        ) : (
          <span
            key={idx}
            className={cx('ms-hbar__seg', filled && 'ms-hbar__seg--full')}
            aria-hidden="true"
          />
        );
      })}
    </div>
  );
}
