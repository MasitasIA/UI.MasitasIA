import { forwardRef, type CSSProperties, type HTMLAttributes } from 'react';
import { cx } from '../../lib/cx';
import { resolveSpace, type SpaceToken } from '../../layouts/flex/flex';
import './grid.css';

export interface GridProps extends HTMLAttributes<HTMLDivElement> {
  /** Número máximo de columnas en contenedores amplios, si no se usa `minItemWidth`. */
  columns?: number;
  /** Ancho mínimo de cada celda para grillas fluidas auto-fit (`'220px'`, `240`, etc.). */
  minItemWidth?: number | string;
  gap?: SpaceToken | string;
  /**
   * Ajusta automáticamente las columnas al ancho real del contenedor (por defecto `true`).
   * Pasá `responsive={false}` para forzar exactamente `columns` columnas sin colapsar.
   */
  responsive?: boolean;
}

export const Grid = forwardRef<HTMLDivElement, GridProps>(function Grid(
  { columns = 3, minItemWidth, gap = 4, responsive = true, className, style, ...rest },
  ref,
) {
  const minWidth =
    minItemWidth !== undefined
      ? typeof minItemWidth === 'number'
        ? `${minItemWidth}px`
        : minItemWidth
      : undefined;

  const resolvedGap = resolveSpace(gap) ?? '16px';
  const safeCols = Math.max(1, columns);

  const template = minWidth
    ? `repeat(auto-fit, minmax(min(100%, ${minWidth}), 1fr))`
    : responsive
      ? `repeat(auto-fit, minmax(min(100%, max(220px, calc((100% - (${safeCols} - 1) * ${resolvedGap}) / ${safeCols} - 1px))), 1fr))`
      : `repeat(${safeCols}, minmax(0, 1fr))`;

  const vars = {
    '--ms-grid-template': template,
    '--ms-grid-gap': resolvedGap,
    ...style,
  } as CSSProperties;

  return (
    <div
      ref={ref}
      data-ms-fit={responsive ? undefined : 'off'}
      className={cx('ms-grid', !minWidth && responsive && 'ms-grid--fixed', className)}
      style={vars}
      {...rest}
    />
  );
});
