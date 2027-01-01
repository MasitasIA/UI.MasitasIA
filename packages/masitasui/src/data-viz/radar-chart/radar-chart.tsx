'use client';

import { useEffect, useMemo, useState, type HTMLAttributes, type ReactNode } from 'react';
import { cx } from '../../lib/cx';
import './radar-chart.css';

export interface RadarChartSeries {
  id: string;
  label: string;
  color?: string;
  /** Valores correspondientes a cada eje definido en `axes`. */
  values: readonly number[];
}

export interface RadarPointInfo {
  seriesId: string;
  seriesLabel: string;
  color: string;
  axis: string;
  axisIndex: number;
  value: number;
  max: number;
}

export interface RadarChartProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onInvalid'> {
  /** Etiquetas de los ejes (mínimo 3 ejes para formar un polígono). */
  axes: readonly string[];
  /** Una o más series comparativas. */
  series: readonly RadarChartSeries[];
  /** Valor máximo de la escala (si se omite, se calcula automáticamente). */
  max?: number;
  /** Cantidad de anillos poligonales de la grilla (por defecto 4). */
  levels?: number;
  /** Tamaño del SVG cuadrado en px (por defecto 260). */
  size?: number;
  showLegend?: boolean;
  showTooltip?: boolean;
  formatTooltip?: (point: RadarPointInfo) => ReactNode;
  emptyMessage?: string;
  /** Notifica valores no finitos (`NaN`/`Infinity`), negativos o menos de 3 ejes. */
  onInvalid?: (reasons: string[]) => void;
  label?: string;
}

const DEFAULT_RADAR_COLORS = [
  'var(--ms-color-chart-1)',
  'var(--ms-color-chart-2)',
  'var(--ms-color-chart-3)',
  'var(--ms-color-chart-4)',
  'var(--ms-color-chart-5)',
  'var(--ms-color-chart-6)',
] as const;

function axisAngle(index: number, total: number): number {
  return (Math.PI * 2 * index) / total - Math.PI / 2;
}

function polarPoint(cxPos: number, cyPos: number, radius: number, angle: number) {
  return {
    x: cxPos + radius * Math.cos(angle),
    y: cyPos + radius * Math.sin(angle),
  };
}

export function RadarChart({
  axes,
  series,
  max: propMax,
  levels = 4,
  size = 260,
  showLegend = true,
  showTooltip = true,
  formatTooltip,
  emptyMessage = 'Se requieren al menos 3 ejes y una serie válida.',
  onInvalid,
  label = 'Gráfico radar',
  className,
  ...rest
}: RadarChartProps) {
  const [hiddenSeries, setHiddenSeries] = useState<string[]>([]);
  const [activePoint, setActivePoint] = useState<RadarPointInfo | null>(null);

  const safeSize = Number.isFinite(size) && size >= 160 ? size : 260;
  const safeLevels = Number.isFinite(levels) && levels >= 2 ? Math.min(8, Math.floor(levels)) : 4;

  const { sanitizedSeries, resolvedMax, invalidReasons } = useMemo(() => {
    const reasons: string[] = [];
    if (axes.length < 3) {
      reasons.push(`RadarChart requiere al menos 3 ejes (recibido ${axes.length}).`);
    }
    if (propMax !== undefined && (!Number.isFinite(propMax) || propMax <= 0)) {
      reasons.push(`El límite max (${String(propMax)}) debe ser un número finito mayor a 0.`);
    }

    const cleaned = series.map((s, sIdx) => {
      const color = s.color ?? DEFAULT_RADAR_COLORS[sIdx % DEFAULT_RADAR_COLORS.length]!;
      const values = axes.map((axisName, aIdx) => {
        const raw = s.values[aIdx] ?? 0;
        if (!Number.isFinite(raw)) {
          reasons.push(`Valor no finito (${String(raw)}) en "${s.label}" / "${axisName}".`);
          return 0;
        }
        if (raw < 0) {
          reasons.push(`Valor negativo (${raw}) no permitido en "${s.label}" / "${axisName}".`);
          return 0;
        }
        return raw;
      });
      return { id: s.id, label: s.label, color, values };
    });

    const autoMax = cleaned.reduce(
      (acc, s) => s.values.reduce((m, v) => (v > m ? v : m), acc),
      0,
    );

    const finalMax =
      propMax !== undefined && Number.isFinite(propMax) && propMax > 0
        ? propMax
        : autoMax > 0
          ? autoMax
          : 100;

    return { sanitizedSeries: cleaned, resolvedMax: finalMax, invalidReasons: reasons };
  }, [axes, propMax, series]);

  useEffect(() => {
    if (invalidReasons.length > 0) {
      onInvalid?.(invalidReasons);
    }
  }, [invalidReasons, onInvalid]);

  const visibleSeries = useMemo(
    () => sanitizedSeries.filter((s) => !hiddenSeries.includes(s.id)),
    [hiddenSeries, sanitizedSeries],
  );

  const center = safeSize / 2;
  const maxRadius = safeSize * 0.34;
  const labelRadius = maxRadius + 20;

  const canRenderChart = axes.length >= 3 && sanitizedSeries.length > 0;

  const toggleSeries = (id: string) => {
    setHiddenSeries((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  return (
    <div className={cx('ms-radar', className)} {...rest}>
      {invalidReasons.length > 0 && (
        <div role="alert" className="ms-radar__alert">
          {invalidReasons.join(' ')}
        </div>
      )}

      {!canRenderChart ? (
        <div className="ms-radar__empty" role="status">
          {emptyMessage}
        </div>
      ) : (
        <div className="ms-radar__stage">
          <svg
            width={safeSize}
            height={safeSize}
            viewBox={`0 0 ${safeSize} ${safeSize}`}
            role="group"
            aria-label={label}
            className="ms-radar__svg"
          >
            {/* Anillos poligonales de grilla */}
            {Array.from({ length: safeLevels }, (_, lvlIdx) => {
              const r = (maxRadius * (lvlIdx + 1)) / safeLevels;
              const pts = axes
                .map((_, aIdx) => {
                  const p = polarPoint(center, center, r, axisAngle(aIdx, axes.length));
                  return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
                })
                .join(' ');
              return (
                <polygon
                  key={`ring-${lvlIdx}`}
                  points={pts}
                  fill="none"
                  stroke="var(--ms-color-border-muted)"
                  strokeWidth={lvlIdx === safeLevels - 1 ? 2 : 1}
                  strokeDasharray={lvlIdx === safeLevels - 1 ? undefined : '3 3'}
                />
              );
            })}

            {/* Ejes radiales y etiquetas */}
            {axes.map((axisName, aIdx) => {
              const angle = axisAngle(aIdx, axes.length);
              const edge = polarPoint(center, center, maxRadius, angle);
              const lblPt = polarPoint(center, center, labelRadius, angle);
              const anchor =
                Math.abs(Math.cos(angle)) < 0.2
                  ? 'middle'
                  : Math.cos(angle) > 0
                    ? 'start'
                    : 'end';
              return (
                <g key={`axis-${axisName}-${aIdx}`}>
                  <line
                    x1={center}
                    y1={center}
                    x2={edge.x}
                    y2={edge.y}
                    stroke="var(--ms-color-border-muted)"
                    strokeWidth={1}
                  />
                  <text
                    x={lblPt.x}
                    y={lblPt.y + 4}
                    textAnchor={anchor}
                    className="ms-radar__axis-label"
                  >
                    {axisName}
                  </text>
                </g>
              );
            })}

            {/* Polígonos y nodos cuadrados por serie */}
            {visibleSeries.map((s) => {
              const coords = s.values.map((val, aIdx) => {
                const ratio = Math.max(0, Math.min(1, val / resolvedMax));
                const pt = polarPoint(
                  center,
                  center,
                  maxRadius * ratio,
                  axisAngle(aIdx, axes.length),
                );
                return { ...pt, val, axis: axes[aIdx] ?? '', axisIndex: aIdx };
              });

              const polyPoints = coords
                .map((c) => `${c.x.toFixed(1)},${c.y.toFixed(1)}`)
                .join(' ');

              return (
                <g key={s.id}>
                  <polygon
                    points={polyPoints}
                    fill={s.color}
                    fillOpacity={0.25}
                    stroke={s.color}
                    strokeWidth={2.5}
                    className="ms-radar__polygon"
                  />
                  {coords.map((c) => {
                    const info: RadarPointInfo = {
                      seriesId: s.id,
                      seriesLabel: s.label,
                      color: s.color,
                      axis: c.axis,
                      axisIndex: c.axisIndex,
                      value: c.val,
                      max: resolvedMax,
                    };
                    const isActive =
                      activePoint?.seriesId === s.id && activePoint.axisIndex === c.axisIndex;
                    return (
                      <rect
                        key={`${s.id}-${c.axisIndex}`}
                        x={c.x - (isActive ? 5 : 4)}
                        y={c.y - (isActive ? 5 : 4)}
                        width={isActive ? 10 : 8}
                        height={isActive ? 10 : 8}
                        fill={isActive ? s.color : 'var(--ms-color-surface)'}
                        stroke={s.color}
                        strokeWidth={2}
                        tabIndex={0}
                        role="button"
                        aria-label={`${s.label} — ${c.axis}: ${c.val} de ${resolvedMax}`}
                        className="ms-radar__node"
                        onMouseEnter={() => setActivePoint(info)}
                        onMouseLeave={() => setActivePoint(null)}
                        onFocus={() => setActivePoint(info)}
                        onBlur={() => setActivePoint(null)}
                      />
                    );
                  })}
                </g>
              );
            })}
          </svg>

          {showTooltip && activePoint && (
            <div role="status" className="ms-radar__tooltip">
              {formatTooltip ? (
                formatTooltip(activePoint)
              ) : (
                <>
                  <strong>{activePoint.seriesLabel}</strong> · {activePoint.axis}:{' '}
                  <span>
                    {activePoint.value}/{activePoint.max}
                  </span>
                </>
              )}
            </div>
          )}
        </div>
      )}

      {showLegend && sanitizedSeries.length > 0 && (
        <div className="ms-radar__legend" role="group" aria-label={`Series de ${label}`}>
          {sanitizedSeries.map((s) => {
            const hidden = hiddenSeries.includes(s.id);
            return (
              <button
                key={s.id}
                type="button"
                aria-pressed={!hidden}
                className={cx(
                  'ms-radar__legend-btn',
                  hidden && 'ms-radar__legend-btn--hidden',
                )}
                onClick={() => toggleSeries(s.id)}
              >
                <span
                  className="ms-radar__swatch"
                  style={{ backgroundColor: s.color }}
                  aria-hidden="true"
                />
                <span>{s.label}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
