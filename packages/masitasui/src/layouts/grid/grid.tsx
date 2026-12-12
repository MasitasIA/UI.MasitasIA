import { forwardRef, type CSSProperties, type HTMLAttributes } from 'react';
import { cx } from '../../lib/cx';
import { resolveSpace, type SpaceToken } from '../../layouts/flex/flex';
import './grid.css';

export interface GridProps extends HTMLAttributes<HTMLDivElement> {
  /** Número fijo de columnas en pantallas medianas+, si no se usa `minItemWidth`. */
  columns?: number;
  /** Ancho mínimo de cada celda para grillas fluidas auto-fit (`'220px'`, `240`, etc.). */
  minItemWidth?: number | string;
  gap?: SpaceToken | string;
}

export const Grid = forwardRef<HTMLDivElement, GridProps>(function Grid(
  { columns = 3, minItemWidth, gap = 4, className, style, ...rest },
  ref,
) {
  const minWidth =
    minItemWidth !== undefined
      ? typeof minItemWidth === 'number'
        ? `${minItemWidth}px`
        : minItemWidth
      : undefined;

  const template = minWidth
    ? `repeat(auto-fit, minmax(min(100%, ${minWidth}), 1fr))`
    : `repeat(${columns}, minmax(0, 1fr))`;

  const vars = {
    '--ms-grid-template': template,
    '--ms-grid-gap': resolveSpace(gap),
    ...style,
  } as CSSProperties;

  return (
    <div
      ref={ref}
      className={cx('ms-grid', !minWidth && 'ms-grid--fixed', className)}
      style={vars}
      {...rest}
    />
  );
});
