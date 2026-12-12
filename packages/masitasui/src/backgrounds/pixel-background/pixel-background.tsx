import { forwardRef, type CSSProperties, type HTMLAttributes } from 'react';
import { cx } from '../../lib/cx';
import './pixel-background.css';

export type PixelBackgroundVariant = 'grid' | 'dots' | 'checker' | 'cross';

export interface PixelBackgroundProps extends HTMLAttributes<HTMLDivElement> {
  variant?: PixelBackgroundVariant;
  /** Tamaño de la celda del patrón en px (`24` por defecto). */
  cellSize?: number;
  /** Desvanece los bordes con una máscara radial suave. */
  fade?: boolean;
  /** Desplaza lentamente el patrón (se detiene con prefers-reduced-motion). */
  animated?: boolean;
}

export const PixelBackground = forwardRef<HTMLDivElement, PixelBackgroundProps>(
  function PixelBackground(
    {
      variant = 'grid',
      cellSize = 24,
      fade = true,
      animated = false,
      className,
      style,
      children,
      ...rest
    },
    ref,
  ) {
    const vars = {
      '--ms-pbg-size': `${cellSize}px`,
      ...style,
    } as CSSProperties;

    return (
      <div
        ref={ref}
        className={cx('ms-pbg', className)}
        style={vars}
        {...rest}
      >
        <div
          aria-hidden="true"
          className={cx(
            'ms-pbg__layer',
            `ms-pbg__layer--${variant}`,
            fade && 'ms-pbg__layer--fade',
            animated && 'ms-pbg__layer--animated',
          )}
        />
        <div className="ms-pbg__content">{children}</div>
      </div>
    );
  },
);
