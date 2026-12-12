import type { HTMLAttributes } from 'react';
import { cx } from '../../lib/cx';
import './heatmap-grid.css';

export interface HeatmapCell {
  label: string;
  value: number;
}

export interface HeatmapGridProps extends HTMLAttributes<HTMLDivElement> {
  /** Matriz por filas o lista plana de celdas. */
  cells: readonly HeatmapCell[];
  columns?: number;
  label?: string;
}

export function HeatmapGrid({
  cells,
  columns = 12,
  label = 'Mapa de actividad',
  className,
  ...rest
}: HeatmapGridProps) {
  const max = Math.max(1, ...cells.map((c) => c.value));

  const bucket = (val: number): 0 | 1 | 2 | 3 | 4 => {
    if (val <= 0) return 0;
    const ratio = val / max;
    if (ratio < 0.25) return 1;
    if (ratio < 0.5) return 2;
    if (ratio < 0.8) return 3;
    return 4;
  };

  return (
    <div
      role="img"
      aria-label={label}
      className={cx('ms-heatmap', className)}
      style={{ gridTemplateColumns: `repeat(${columns}, 14px)` }}
      {...rest}
    >
      {cells.map((cell, idx) => (
        <span
          key={`${cell.label}-${idx}`}
          title={`${cell.label}: ${cell.value}`}
          className={cx('ms-heatmap__cell', `ms-heatmap__cell--l${bucket(cell.value)}`)}
        />
      ))}
    </div>
  );
}
