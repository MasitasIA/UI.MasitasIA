import { forwardRef, type HTMLAttributes } from 'react';
import { cx } from '../../lib/cx';
import './pixel-prose.css';

export interface PixelProseProps extends HTMLAttributes<HTMLDivElement> {
  /** Escala tipográfica base del artículo. */
  size?: 'sm' | 'md' | 'lg';
  /** Ancho máximo de lectura cómoda (`ch`). */
  maxWidth?: 'sm' | 'md' | 'lg' | 'full';
}

export const PixelProse = forwardRef<HTMLDivElement, PixelProseProps>(function PixelProse(
  { size = 'md', maxWidth = 'md', className, children, ...rest },
  ref,
) {
  return (
    <div
      ref={ref}
      className={cx('ms-prose', `ms-prose--${size}`, `ms-prose--w-${maxWidth}`, className)}
      {...rest}
    >
      {children}
    </div>
  );
});
