'use client';

import { forwardRef, useState, type HTMLAttributes, type KeyboardEvent } from 'react';
import { cx } from '../../lib/cx';
import { useControllableState } from '../../lib/use-controllable-state';
import { PixelIcon } from '../../pixel-art/pixel-icon/pixel-icon';
import './rating-stars.css';

export interface RatingStarsProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange'> {
  /** Valoración controlada (0 a `max`). */
  value?: number;
  /** Valoración inicial no controlada. */
  defaultValue?: number;
  /** Callback al seleccionar una valoración en modo interactivo. */
  onValueChange?: (value: number) => void;
  /** Cantidad máxima de estrellas. */
  max?: number;
  /** Si es `true`, solo muestra la valoración sin permitir editarla. */
  readOnly?: boolean;
  /** Cantidad de reseñas mostradas junto a las estrellas. */
  count?: number;
  /** Muestra el valor numérico (`4.8`). */
  showValue?: boolean;
  size?: 'sm' | 'md' | 'lg';
  label?: string;
}

const ICON_SIZES = { sm: 13, md: 16, lg: 22 } as const;

export const RatingStars = forwardRef<HTMLDivElement, RatingStarsProps>(function RatingStars(
  {
    value,
    defaultValue = 0,
    onValueChange,
    max = 5,
    readOnly = true,
    count,
    showValue = false,
    size = 'md',
    label = 'Valoración',
    className,
    ...rest
  },
  ref,
) {
  const safeMax = Math.max(1, Math.min(10, Math.round(max)));
  const [current, setCurrent] = useControllableState({
    value,
    defaultValue,
    onChange: onValueChange,
  });
  const [hovered, setHovered] = useState<number | null>(null);

  const displayed = hovered ?? current;
  const iconPx = ICON_SIZES[size];

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (readOnly) return;
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      e.preventDefault();
      setCurrent(Math.min(safeMax, Math.round(current) + 1));
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      e.preventDefault();
      setCurrent(Math.max(1, Math.round(current) - 1));
    } else if (e.key === 'Home') {
      e.preventDefault();
      setCurrent(1);
    } else if (e.key === 'End') {
      e.preventDefault();
      setCurrent(safeMax);
    }
  };

  return (
    <div
      ref={ref}
      className={cx('ms-rating', `ms-rating--${size}`, !readOnly && 'ms-rating--interactive', className)}
      role={readOnly ? 'img' : 'slider'}
      tabIndex={readOnly ? undefined : 0}
      aria-label={`${label}: ${current} de ${safeMax}`}
      aria-valuemin={readOnly ? undefined : 1}
      aria-valuemax={readOnly ? undefined : safeMax}
      aria-valuenow={readOnly ? undefined : current}
      onKeyDown={handleKeyDown}
      onMouseLeave={() => setHovered(null)}
      {...rest}
    >
      <span className="ms-rating__stars" aria-hidden="true">
        {Array.from({ length: safeMax }, (_, idx) => {
          const starNum = idx + 1;
          const filled = displayed >= starNum - 0.25;
          if (readOnly) {
            return (
              <span
                key={starNum}
                className={cx('ms-rating__star', filled && 'ms-rating__star--filled')}
              >
                <PixelIcon name="star" size={iconPx} />
              </span>
            );
          }
          return (
            <button
              key={starNum}
              type="button"
              tabIndex={-1}
              className={cx('ms-rating__star', 'ms-rating__star-btn', filled && 'ms-rating__star--filled')}
              onMouseEnter={() => setHovered(starNum)}
              onClick={() => setCurrent(starNum)}
              aria-label={`${starNum} de ${safeMax}`}
            >
              <PixelIcon name="star" size={iconPx} />
            </button>
          );
        })}
      </span>

      {showValue && <span className="ms-rating__val">{current.toFixed(1)}</span>}
      {count !== undefined && <span className="ms-rating__count">({count})</span>}
    </div>
  );
});
