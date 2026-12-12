import { forwardRef, type HTMLAttributes } from 'react';
import { cx } from '../../lib/cx';
import './spinner.css';

export interface SpinnerProps extends HTMLAttributes<HTMLSpanElement> {
  size?: 'sm' | 'md' | 'lg';
  label?: string;
}

export const Spinner = forwardRef<HTMLSpanElement, SpinnerProps>(function Spinner(
  { size = 'md', label = 'Cargando…', className, ...rest },
  ref,
) {
  return (
    <span
      ref={ref}
      role="status"
      aria-label={label}
      className={cx('ms-spinner', `ms-spinner--${size}`, className)}
      {...rest}
    >
      <span className="ms-spinner__cell" aria-hidden="true" />
      <span className="ms-spinner__cell" aria-hidden="true" />
      <span className="ms-spinner__cell" aria-hidden="true" />
      <span className="ms-spinner__cell" aria-hidden="true" />
    </span>
  );
});
