import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { cx } from '../../lib/cx';
import './divider.css';

export interface DividerProps extends HTMLAttributes<HTMLDivElement> {
  orientation?: 'horizontal' | 'vertical';
  variant?: 'solid' | 'dashed' | 'pixel';
  label?: ReactNode;
}

export const Divider = forwardRef<HTMLDivElement, DividerProps>(function Divider(
  { orientation = 'horizontal', variant = 'solid', label, className, ...rest },
  ref,
) {
  return (
    <div
      ref={ref}
      role="separator"
      aria-orientation={orientation}
      className={cx(
        'ms-divider',
        `ms-divider--${orientation}`,
        `ms-divider--${variant}`,
        Boolean(label) && 'ms-divider--labeled',
        className,
      )}
      {...rest}
    >
      {label && <span className="ms-divider__label">{label}</span>}
    </div>
  );
});
