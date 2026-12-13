import type { HTMLAttributes } from 'react';
import { cx } from '../../lib/cx';
import './gauge-chart.css';

export interface GaugeChartProps extends HTMLAttributes<HTMLDivElement> {
  /** Valor actual del medidor. */
  value: number;
  min?: number;
  max?: number;
  /** Etiqueta visible debajo del valor. */
  label?: string;
  /** Sufijo de unidad (ej. "%", "ms", "FPS"). */
  unit?: string;
  /** Cantidad de bloques pixelados en el arco semicircular. */
  segments?: number;
  /** Ancho del SVG en px (por defecto 220). */
  size?: number;
  tone?: 'auto' | 'primary' | 'accent' | 'warning' | 'danger';
}

export function GaugeChart({
  value,
  min = 0,
  max = 100,
  label = 'RENDIMIENTO',
  unit = '%',
  segments = 16,
  size = 220,
  tone = 'auto',
  className,
  ...rest
}: GaugeChartProps) {
  const span = Math.max(1e-6, max - min);
  const clamped = Math.max(min, Math.min(max, value));
  const ratio = (clamped - min) / span;
  const activeCount = Math.round(ratio * segments);

  const resolvedTone =
    tone === 'auto'
      ? ratio >= 0.75
        ? 'accent'
        : ratio >= 0.4
          ? 'warning'
          : 'danger'
      : tone;

  const colorMap: Record<Exclude<GaugeChartProps['tone'], undefined | 'auto'>, string> = {
    primary: 'var(--ms-color-primary)',
    accent: 'var(--ms-color-accent)',
    warning: 'var(--ms-color-warning)',
    danger: 'var(--ms-color-danger)',
  };

  const activeColor = colorMap[resolvedTone];
  const cxCenter = size / 2;
  const cyCenter = size * 0.56;
  const radius = size * 0.38;
  const height = Math.round(size * 0.64);

  const blocks = Array.from({ length: segments }, (_, i) => {
    const angleDeg = 180 - (i + 0.5) * (180 / segments);
    const rad = (angleDeg * Math.PI) / 180;
    const x = cxCenter + Math.cos(rad) * radius;
    const y = cyCenter - Math.sin(rad) * radius;
    const rot = 90 - angleDeg;
    return { i, x, y, rot, filled: i < activeCount };
  });

  return (
    <div
      role="meter"
      aria-label={label}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={clamped}
      className={cx('ms-gauge', className)}
      {...rest}
    >
      <svg
        width={size}
        height={height}
        viewBox={`0 0 ${size} ${height}`}
        aria-hidden="true"
        className="ms-gauge__svg"
      >
        {blocks.map((b) => (
          <rect
            key={b.i}
            x={b.x - 6}
            y={b.y - 10}
            width={12}
            height={20}
            fill={b.filled ? activeColor : 'var(--ms-color-bg-subtle)'}
            stroke="var(--ms-color-border)"
            strokeWidth={2}
            transform={`rotate(${b.rot} ${b.x} ${b.y})`}
          />
        ))}
      </svg>

      <div className="ms-gauge__readout">
        <strong className="ms-gauge__value">
          {Math.round(clamped)}
          {unit}
        </strong>
        <span className="ms-gauge__label">{label}</span>
      </div>

      <div className="ms-gauge__bounds" aria-hidden="true">
        <span>
          {min}
          {unit}
        </span>
        <span>
          {max}
          {unit}
        </span>
      </div>
    </div>
  );
}
