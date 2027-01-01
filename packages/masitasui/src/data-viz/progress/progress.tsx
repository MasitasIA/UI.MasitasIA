'use client';

import { forwardRef, useId, type CSSProperties, type HTMLAttributes, type ReactNode } from 'react';
import { cx } from '../../lib/cx';
import './progress.css';

export interface ProgressProps extends HTMLAttributes<HTMLDivElement> {
  value?: number;
  max?: number;
  label?: ReactNode;
  showValue?: boolean;
  tone?: 'primary' | 'secondary' | 'accent' | 'success' | 'warning' | 'danger';
  segmented?: boolean;
  indeterminate?: boolean;
}

export const Progress = forwardRef<HTMLDivElement, ProgressProps>(function Progress(
  {
    value = 0,
    max = 100,
    label,
    showValue = false,
    tone = 'primary',
    segmented = true,
    indeterminate = false,
    className,
    style,
    ...rest
  },
  ref,
) {
  const labelId = useId();
  const safeMax = Math.max(1, max);
  const clamped = Math.min(safeMax, Math.max(0, value));
  const pct = Math.round((clamped / safeMax) * 100);

  const vars = {
    '--ms-progress-pct': `${pct}%`,
    ...style,
  } as CSSProperties;

  return (
    <div ref={ref} className={cx('ms-progress', `ms-progress--${tone}`, className)} style={vars} {...rest}>
      {(label || showValue) && (
        <div className="ms-progress__head">
          {label && (
            <span id={labelId} className="ms-progress__label">
              {label}
            </span>
          )}
          {showValue && !indeterminate && <span className="ms-progress__value">{pct}%</span>}
        </div>
      )}
      <div
        role="progressbar"
        aria-labelledby={label ? labelId : undefined}
        aria-label={label ? undefined : 'Progreso'}
        aria-valuemin={0}
        aria-valuemax={safeMax}
        aria-valuenow={indeterminate ? undefined : clamped}
        className={cx(
          'ms-progress__track',
          segmented && 'ms-progress__track--segmented',
          indeterminate && 'ms-progress__track--indeterminate',
        )}
      >
        <div className="ms-progress__fill" />
      </div>
    </div>
  );
});
