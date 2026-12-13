'use client';

import { useState, type HTMLAttributes } from 'react';
import { cx } from '../../lib/cx';
import './donut-chart.css';

export interface DonutChartDatum {
  label: string;
  value: number;
  color?: string;
}

export interface DonutChartProps extends HTMLAttributes<HTMLDivElement> {
  data: readonly DonutChartDatum[];
  /** Diámetro del gráfico en px (por defecto 180). */
  size?: number;
  /** Grosor del anillo en px (por defecto 28). */
  thickness?: number;
  /** Texto descriptivo en el centro cuando no hay segmento activo. */
  centerLabel?: string;
  showLegend?: boolean;
  /** Etiqueta accesible para el SVG. */
  label?: string;
}

const DEFAULT_COLORS = [
  'var(--ms-color-chart-1)',
  'var(--ms-color-chart-2)',
  'var(--ms-color-chart-3)',
  'var(--ms-color-chart-4)',
  'var(--ms-color-chart-5)',
  'var(--ms-color-chart-6)',
];

export function DonutChart({
  data,
  size = 180,
  thickness = 28,
  centerLabel = 'TOTAL',
  showLegend = true,
  label = 'Gráfico de dona',
  className,
  ...rest
}: DonutChartProps) {
  const [activeIdx, setActiveIdx] = useState<number | null>(null);

  const safeData = data.filter((d) => d.value > 0);
  const total = safeData.reduce((acc, d) => acc + d.value, 0);
  const radius = Math.max(12, (size - thickness) / 2);
  const circumference = 2 * Math.PI * radius;

  const segments = safeData.reduce<
    Array<DonutChartDatum & { color: string; dash: number; offset: number; pct: number }>
  >((acc, item, idx) => {
    const prevUsed = acc.reduce((s, x) => s + x.dash, 0);
    const ratio = total > 0 ? item.value / total : 0;
    const dash = ratio * circumference;
    acc.push({
      ...item,
      color: item.color ?? DEFAULT_COLORS[idx % DEFAULT_COLORS.length]!,
      dash,
      offset: -prevUsed,
      pct: Math.round(ratio * 100),
    });
    return acc;
  }, []);

  const active = activeIdx !== null ? segments[activeIdx] ?? null : null;

  return (
    <div className={cx('ms-donut', className)} {...rest}>
      <div className="ms-donut__chart" style={{ width: size, height: size }}>
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          role="img"
          aria-label={`${label}: total ${total}`}
        >
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="var(--ms-color-border-muted)"
            strokeWidth={thickness}
          />
          <g transform={`rotate(-90 ${size / 2} ${size / 2})`}>
            {segments.map((seg, idx) => (
              <circle
                key={seg.label}
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="none"
                stroke={seg.color}
                strokeWidth={activeIdx === idx ? thickness + 4 : thickness}
                strokeDasharray={`${Math.max(0, seg.dash - 2)} ${circumference}`}
                strokeDashoffset={seg.offset}
                className="ms-donut__slice"
                onMouseEnter={() => setActiveIdx(idx)}
                onMouseLeave={() => setActiveIdx(null)}
              />
            ))}
          </g>
        </svg>

        <div className="ms-donut__center" aria-live="polite">
          <strong className="ms-donut__value">{active ? `${active.pct}%` : total}</strong>
          <span className="ms-donut__label">{active ? active.label : centerLabel}</span>
        </div>
      </div>

      {showLegend && segments.length > 0 && (
        <ul className="ms-donut__legend">
          {segments.map((seg, idx) => (
            <li key={seg.label}>
              <button
                type="button"
                className={cx('ms-donut__legend-btn', activeIdx === idx && 'ms-donut__legend-btn--active')}
                onMouseEnter={() => setActiveIdx(idx)}
                onMouseLeave={() => setActiveIdx(null)}
                onFocus={() => setActiveIdx(idx)}
                onBlur={() => setActiveIdx(null)}
              >
                <span className="ms-donut__swatch" style={{ backgroundColor: seg.color }} />
                <span className="ms-donut__legend-name">{seg.label}</span>
                <span className="ms-donut__legend-val">
                  {seg.value} ({seg.pct}%)
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
