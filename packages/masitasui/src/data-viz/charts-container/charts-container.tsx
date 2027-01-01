'use client';

import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { Spinner } from '../../core/spinner/spinner';
import type { CornerStyle, PixelBorderStyle } from '../../lib/corners';
import { cx } from '../../lib/cx';
import { PixelPanel } from '../../layouts/pixel-panel/pixel-panel';
import './charts-container.css';

export interface ChartLegendItem {
  label: string;
  color: string;
}

export interface ChartsContainerProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  title: ReactNode;
  subtitle?: ReactNode;
  toolbar?: ReactNode;
  legend?: readonly ChartLegendItem[];
  loading?: boolean;
  empty?: boolean;
  emptyMessage?: ReactNode;
  corners?: CornerStyle;
  borderStyle?: PixelBorderStyle;
}

export const ChartsContainer = forwardRef<HTMLDivElement, ChartsContainerProps>(
  function ChartsContainer(
    {
      title,
      subtitle,
      toolbar,
      legend,
      loading = false,
      empty = false,
      emptyMessage = 'Sin datos para este periodo.',
      corners,
      borderStyle,
      className,
      children,
      ...rest
    },
    ref,
  ) {
    return (
      <PixelPanel
        ref={ref}
        padding="none"
        corners={corners}
        borderStyle={borderStyle}
        className={cx('ms-chart-box', className)}
        {...rest}
      >
        <div className="ms-chart-box__head">
          <div className="ms-chart-box__titles">
            <h3 className="ms-chart-box__title">{title}</h3>
            {subtitle && <p className="ms-chart-box__subtitle">{subtitle}</p>}
          </div>
          {toolbar && <div className="ms-chart-box__toolbar">{toolbar}</div>}
        </div>
        <div className="ms-chart-box__canvas">
          {loading ? (
            <div className="ms-chart-box__state">
              <Spinner />
            </div>
          ) : empty ? (
            <div className="ms-chart-box__state">{emptyMessage}</div>
          ) : (
            children
          )}
        </div>
        {legend && legend.length > 0 && (
          <div className="ms-chart-box__legend">
            {legend.map((entry) => (
              <span key={entry.label} className="ms-chart-box__legend-item">
                <span
                  className="ms-chart-box__swatch"
                  style={{ backgroundColor: entry.color }}
                  aria-hidden="true"
                />
                <span>{entry.label}</span>
              </span>
            ))}
          </div>
        )}
      </PixelPanel>
    );
  },
);

export interface ChartDatum {
  label: string;
  value: number;
  color?: string;
}

export interface PixelBarChartProps {
  data: readonly ChartDatum[];
  height?: number;
  label?: string;
  /** Esquinas superiores de las barras: rectas o escalonadas pixel art. */
  corners?: CornerStyle;
}

function buildBarPath(x: number, y: number, w: number, h: number, corners: CornerStyle): string {
  const bottom = y + h;
  if (corners === 'sharp' || h < 8 || w < 12) {
    return `M${x} ${bottom} V${y} H${x + w} V${bottom} Z`;
  }
  const deepCurve = corners === 'pixel-xl' || corners === 'pill' || corners === 'circle';
  if (deepCurve && w >= 24 && h >= 16) {
    const s = 3;
    return `M${x} ${bottom} V${y + s * 3} H${x + s} V${y + s * 2} H${x + s * 2} V${y + s} H${x + s * 3} V${y} H${x + w - s * 3} V${y + s} H${x + w - s * 2} V${y + s * 2} H${x + w - s} V${y + s * 3} H${x + w} V${bottom} Z`;
  }
  const s = corners === 'pixel-lg' && w >= 20 && h >= 12 ? 3 : 2;
  if ((corners === 'pixel-lg' || deepCurve) && w >= 20 && h >= 12) {
    return `M${x} ${bottom} V${y + s * 2} H${x + s} V${y + s} H${x + s * 2} V${y} H${x + w - s * 2} V${y + s} H${x + w - s} V${y + s * 2} H${x + w} V${bottom} Z`;
  }
  return `M${x} ${bottom} V${y + s} H${x + s} V${y} H${x + w - s} V${y + s} H${x + w} V${bottom} Z`;
}

export function PixelBarChart({
  data,
  height = 180,
  label = 'Gráfico de barras',
  corners = 'sharp',
}: PixelBarChartProps) {
  const max = Math.max(1, ...data.map((d) => d.value));
  const w = Math.max(240, data.length * 56);
  const padTop = 14;
  const padBottom = 26;
  const plotH = height - padTop - padBottom;
  const slotW = w / Math.max(1, data.length);
  const barW = Math.max(14, Math.floor(slotW * 0.58));

  return (
    <svg
      viewBox={`0 0 ${w} ${height}`}
      role="img"
      aria-label={label}
      shapeRendering="crispEdges"
      className="ms-chart-svg"
    >
      {[0.25, 0.5, 0.75, 1].map((step) => {
        const y = Math.round(padTop + plotH * (1 - step));
        return (
          <line
            key={step}
            x1={0}
            x2={w}
            y1={y}
            y2={y}
            stroke="var(--ms-color-border-muted)"
            strokeDasharray="4 4"
          />
        );
      })}
      {data.map((d, idx) => {
        const rawH = Math.round((d.value / max) * plotH);
        const steppedH = Math.max(4, Math.round(rawH / 4) * 4);
        const x = Math.round(idx * slotW + (slotW - barW) / 2);
        const y = padTop + plotH - steppedH;
        const barPath = buildBarPath(x, y, barW, steppedH, corners);
        const shadowPath = buildBarPath(x + 3, y + 3, barW, steppedH, corners);
        return (
          <g key={d.label}>
            <path d={shadowPath} fill="var(--ms-color-shadow)" opacity="0.35" />
            <path
              d={barPath}
              fill={d.color ?? 'var(--ms-color-chart-1)'}
              stroke="var(--ms-color-border)"
              strokeWidth="2"
            />
            <text
              x={Math.round(x + barW / 2)}
              y={height - 8}
              textAnchor="middle"
              className="ms-chart-svg__label"
            >
              {d.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export interface PixelLineChartProps {
  data: readonly ChartDatum[];
  height?: number;
  stepped?: boolean;
  color?: string;
  label?: string;
}

export function PixelLineChart({
  data,
  height = 180,
  stepped = true,
  color = 'var(--ms-color-chart-3)',
  label = 'Gráfico de líneas',
}: PixelLineChartProps) {
  const max = Math.max(1, ...data.map((d) => d.value));
  const min = Math.min(0, ...data.map((d) => d.value));
  const span = Math.max(1, max - min);
  const w = 420;
  const padX = 20;
  const padTop = 16;
  const padBottom = 26;
  const plotW = w - padX * 2;
  const plotH = height - padTop - padBottom;

  const pts = data.map((d, idx) => {
    const x = data.length <= 1 ? w / 2 : Math.round(padX + (idx / (data.length - 1)) * plotW);
    const y = Math.round(padTop + plotH - ((d.value - min) / span) * plotH);
    return { x, y, label: d.label, value: d.value };
  });

  let dPath = '';
  pts.forEach((pt, idx) => {
    if (idx === 0) {
      dPath += `M${pt.x} ${pt.y}`;
    } else if (stepped) {
      const prev = pts[idx - 1]!;
      const midX = Math.round((prev.x + pt.x) / 2);
      dPath += `H${midX}V${pt.y}H${pt.x}`;
    } else {
      dPath += `L${pt.x} ${pt.y}`;
    }
  });

  return (
    <svg
      viewBox={`0 0 ${w} ${height}`}
      role="img"
      aria-label={label}
      shapeRendering="crispEdges"
      className="ms-chart-svg"
    >
      {[0.25, 0.5, 0.75, 1].map((step) => {
        const y = Math.round(padTop + plotH * (1 - step));
        return (
          <line
            key={step}
            x1={padX}
            x2={w - padX}
            y1={y}
            y2={y}
            stroke="var(--ms-color-border-muted)"
            strokeDasharray="4 4"
          />
        );
      })}
      {dPath && <path d={dPath} fill="none" stroke={color} strokeWidth="3" />}
      {pts.map((pt) => (
        <g key={pt.label}>
          <rect
            x={pt.x - 4}
            y={pt.y - 4}
            width={8}
            height={8}
            fill="var(--ms-color-surface)"
            stroke={color}
            strokeWidth="2"
          />
          <text x={pt.x} y={height - 8} textAnchor="middle" className="ms-chart-svg__label">
            {pt.label}
          </text>
        </g>
      ))}
    </svg>
  );
}

export function PixelSparkline({
  values,
  color = 'var(--ms-color-chart-1)',
  label = 'Tendencia',
}: {
  values: readonly number[];
  color?: string;
  label?: string;
}) {
  if (values.length === 0) return null;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = Math.max(1, max - min);
  const w = 120;
  const h = 32;

  let d = '';
  values.forEach((val, idx) => {
    const x = values.length <= 1 ? w / 2 : Math.round((idx / (values.length - 1)) * (w - 6) + 3);
    const y = Math.round(h - 4 - ((val - min) / span) * (h - 8));
    if (idx === 0) d += `M${x} ${y}`;
    else d += `H${x}V${y}`;
  });

  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      width={w}
      height={h}
      role="img"
      aria-label={label}
      shapeRendering="crispEdges"
      className="ms-sparkline"
    >
      <path d={d} fill="none" stroke={color} strokeWidth="2" />
    </svg>
  );
}
