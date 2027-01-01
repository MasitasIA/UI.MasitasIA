'use client';

import { useEffect, useMemo, useState, type HTMLAttributes, type ReactNode } from 'react';
import { cx } from '../../lib/cx';
import './area-chart.css';

export interface AreaChartSeries {
  id: string;
  label: string;
  color?: string;
  /** Valores numéricos por punto del eje X. `null` o `undefined` indican dato faltante. */
  data: ReadonlyArray<number | null | undefined>;
}

export interface AreaChartPointInfo {
  seriesId: string;
  seriesLabel: string;
  color: string;
  xLabel: string;
  index: number;
  value: number;
  stackedTop: number;
}

export interface AreaChartProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onInvalid'> {
  /** Etiquetas del eje X. */
  labels: readonly string[];
  /** Series a graficar (una o múltiples). */
  series: readonly AreaChartSeries[];
  /** Apila verticalmente las series sobre el mismo índice X. */
  stacked?: boolean;
  /** Traza escalones ortogonales estilo Pixel Art en lugar de segmentos diagonales. */
  stepped?: boolean;
  /** Altura del lienzo SVG en píxeles (por defecto 220). */
  height?: number;
  /** Muestra líneas guía horizontales y etiquetas del eje Y. */
  showGrid?: boolean;
  /** Cantidad de divisiones del eje Y (por defecto 4). */
  yTicks?: number;
  /** Límite inferior explícito del eje Y. */
  yMin?: number;
  /** Límite superior explícito del eje Y. */
  yMax?: number;
  /** Formateador personalizado para etiquetas del eje Y. */
  formatY?: (value: number) => string;
  /** Formateador personalizado para etiquetas del eje X. */
  formatX?: (label: string, index: number) => string;
  /** Muestra leyenda interactiva para resaltar u ocultar series. */
  showLegend?: boolean;
  /** Muestra tooltip al enfocar o pasar sobre un punto. */
  showTooltip?: boolean;
  formatTooltip?: (point: AreaChartPointInfo) => ReactNode;
  emptyMessage?: string;
  /** Se dispara si alguna serie contiene valores no finitos (`NaN` o `Infinity`). */
  onInvalid?: (reasons: string[]) => void;
  label?: string;
}

const DEFAULT_AREA_COLORS = [
  'var(--ms-color-chart-1)',
  'var(--ms-color-chart-2)',
  'var(--ms-color-chart-3)',
  'var(--ms-color-chart-4)',
  'var(--ms-color-chart-5)',
  'var(--ms-color-chart-6)',
] as const;

interface PlottedPoint extends AreaChartPointInfo {
  x: number;
  yTop: number;
  yBase: number;
}

function buildLineCommand(pts: readonly { x: number; y: number }[], stepped: boolean): string {
  let d = '';
  pts.forEach((pt, idx) => {
    if (idx === 0) {
      d += `M ${pt.x} ${pt.y}`;
    } else if (stepped) {
      const prev = pts[idx - 1]!;
      const midX = Math.round((prev.x + pt.x) / 2);
      d += ` H ${midX} V ${pt.y} H ${pt.x}`;
    } else {
      d += ` L ${pt.x} ${pt.y}`;
    }
  });
  return d;
}

function buildAreaCommand(
  pts: readonly { x: number; yTop: number; yBase: number }[],
  stepped: boolean,
): string {
  if (pts.length === 0) return '';
  if (pts.length === 1) {
    const p = pts[0]!;
    return `M ${p.x - 3} ${p.yBase} V ${p.yTop} H ${p.x + 3} V ${p.yBase} Z`;
  }
  const topCmd = buildLineCommand(
    pts.map((p) => ({ x: p.x, y: p.yTop })),
    stepped,
  );
  let bottomCmd = '';
  for (let i = pts.length - 1; i >= 0; i--) {
    const curr = pts[i]!;
    if (i === pts.length - 1) {
      bottomCmd += ` L ${curr.x} ${curr.yBase}`;
    } else if (stepped) {
      const nextRight = pts[i + 1]!;
      const midX = Math.round((curr.x + nextRight.x) / 2);
      bottomCmd += ` H ${midX} V ${curr.yBase} H ${curr.x}`;
    } else {
      bottomCmd += ` L ${curr.x} ${curr.yBase}`;
    }
  }
  return `${topCmd}${bottomCmd} Z`;
}

export function AreaChart({
  labels,
  series,
  stacked = false,
  stepped = true,
  height = 220,
  showGrid = true,
  yTicks = 4,
  yMin: propYMin,
  yMax: propYMax,
  formatY = (v) => `${Math.round(v * 10) / 10}`,
  formatX = (lbl) => lbl,
  showLegend = true,
  showTooltip = true,
  formatTooltip,
  emptyMessage = 'Sin datos válidos para graficar.',
  onInvalid,
  label = 'Gráfico de áreas',
  className,
  ...rest
}: AreaChartProps) {
  const [hiddenSeries, setHiddenSeries] = useState<string[]>([]);
  const [activePoint, setActivePoint] = useState<PlottedPoint | null>(null);

  const safeHeight = Number.isFinite(height) && height >= 120 ? height : 220;
  const safeTicks = Number.isFinite(yTicks) && yTicks >= 2 ? Math.min(8, Math.floor(yTicks)) : 4;

  const { sanitizedSeries, invalidReasons } = useMemo(() => {
    const reasons: string[] = [];
    const cleaned = series.map((s, sIdx) => {
      const color = s.color ?? DEFAULT_AREA_COLORS[sIdx % DEFAULT_AREA_COLORS.length]!;
      const values: Array<number | null> = labels.map((_, idx) => {
        const raw = s.data[idx];
        if (raw === null || raw === undefined) return null;
        if (!Number.isFinite(raw)) {
          reasons.push(
            `Valor no finito (${String(raw)}) en serie "${s.label}" [${labels[idx] ?? idx}].`,
          );
          return null;
        }
        if (stacked && raw < 0) {
          reasons.push(
            `Valor negativo (${raw}) no permitido en modo apilado en serie "${s.label}".`,
          );
          return null;
        }
        return raw;
      });
      return { id: s.id, label: s.label, color, values };
    });
    return { sanitizedSeries: cleaned, invalidReasons: reasons };
  }, [labels, series, stacked]);

  useEffect(() => {
    if (invalidReasons.length > 0) {
      onInvalid?.(invalidReasons);
    }
  }, [invalidReasons, onInvalid]);

  const visibleSeries = useMemo(
    () => sanitizedSeries.filter((s) => !hiddenSeries.includes(s.id)),
    [hiddenSeries, sanitizedSeries],
  );

  const hasAnyValidPoint = useMemo(
    () => visibleSeries.some((s) => s.values.some((v) => v !== null)),
    [visibleSeries],
  );

  const width = Math.max(380, labels.length * 62);
  const padLeft = 46;
  const padRight = 18;
  const padTop = 18;
  const padBottom = 30;
  const plotW = Math.max(60, width - padLeft - padRight);
  const plotH = Math.max(50, safeHeight - padTop - padBottom);

  const computedChart = useMemo(() => {
    let minVal = propYMin !== undefined && Number.isFinite(propYMin) ? propYMin : 0;
    let maxVal = propYMax !== undefined && Number.isFinite(propYMax) ? propYMax : 0;
    const autoBounds = propYMin === undefined || propYMax === undefined;

    if (autoBounds) {
      let localMin = 0;
      let localMax = 1;
      let found = false;

      labels.forEach((_, xIdx) => {
        let running = 0;
        visibleSeries.forEach((s) => {
          const val = s.values[xIdx];
          if (val === null || val === undefined) return;
          found = true;
          if (stacked) {
            running += val;
            if (running > localMax) localMax = running;
          } else {
            if (val < localMin) localMin = val;
            if (val > localMax) localMax = val;
          }
        });
      });

      if (!found) {
        localMin = 0;
        localMax = 10;
      } else if (localMax === localMin) {
        localMax = localMin + 10;
      }

      if (propYMin === undefined) minVal = localMin;
      if (propYMax === undefined) maxVal = localMax;
    }

    const span = maxVal > minVal ? maxVal - minVal : 1;
    const toX = (idx: number) =>
      labels.length <= 1
        ? Math.round(padLeft + plotW / 2)
        : Math.round(padLeft + (idx / (labels.length - 1)) * plotW);
    const toY = (val: number) => {
      const clamped = Math.max(minVal, Math.min(maxVal, val));
      return Math.round(padTop + plotH - ((clamped - minVal) / span) * plotH);
    };

    const baselineValue = Math.max(minVal, Math.min(maxVal, 0));
    const baselineY = toY(baselineValue);
    const cumulative = new Array<number>(labels.length).fill(0);

    const layers = visibleSeries.map((s) => {
      const segments: PlottedPoint[][] = [];
      let currentSegment: PlottedPoint[] = [];
      const allPoints: PlottedPoint[] = [];

      labels.forEach((xLbl, xIdx) => {
        const raw = s.values[xIdx];
        if (raw === null || raw === undefined) {
          if (currentSegment.length > 0) {
            segments.push(currentSegment);
            currentSegment = [];
          }
          return;
        }
        const baseVal = stacked ? (cumulative[xIdx] ?? 0) : baselineValue;
        const topVal = stacked ? baseVal + raw : raw;
        if (stacked) {
          cumulative[xIdx] = topVal;
        }
        const pt: PlottedPoint = {
          seriesId: s.id,
          seriesLabel: s.label,
          color: s.color,
          xLabel: xLbl,
          index: xIdx,
          value: raw,
          stackedTop: topVal,
          x: toX(xIdx),
          yTop: toY(topVal),
          yBase: stacked ? toY(baseVal) : baselineY,
        };
        currentSegment.push(pt);
        allPoints.push(pt);
      });

      if (currentSegment.length > 0) {
        segments.push(currentSegment);
      }

      return {
        ...s,
        segments,
        allPoints,
      };
    });

    const ticks = Array.from({ length: safeTicks + 1 }, (_, i) => {
      const ratio = i / safeTicks;
      const val = minVal + span * ratio;
      return {
        value: val,
        y: Math.round(padTop + plotH * (1 - ratio)),
      };
    });

    return { layers, ticks, toX };
  }, [
    labels,
    padLeft,
    padTop,
    plotH,
    plotW,
    propYMax,
    propYMin,
    safeTicks,
    stacked,
    visibleSeries,
  ]);

  const toggleSeries = (id: string) => {
    setHiddenSeries((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  return (
    <div className={cx('ms-area-chart', className)} {...rest}>
      {invalidReasons.length > 0 && (
        <div role="alert" className="ms-area-chart__alert">
          Datos inválidos omitidos: {invalidReasons.join(' ')}
        </div>
      )}

      {labels.length === 0 || series.length === 0 || !hasAnyValidPoint ? (
        <div className="ms-area-chart__empty" role="status">
          {emptyMessage}
        </div>
      ) : (
        <div className="ms-area-chart__stage">
          <svg
            viewBox={`0 0 ${width} ${safeHeight}`}
            role="group"
            aria-label={label}
            className="ms-area-chart__svg"
          >
            {showGrid &&
              computedChart.ticks.map((tick, tIdx) => (
                <g key={tIdx}>
                  <line
                    x1={padLeft}
                    x2={width - padRight}
                    y1={tick.y}
                    y2={tick.y}
                    stroke="var(--ms-color-border-muted)"
                    strokeDasharray="4 4"
                  />
                  <text
                    x={padLeft - 8}
                    y={tick.y + 4}
                    textAnchor="end"
                    className="ms-area-chart__axis-label"
                  >
                    {formatY(tick.value)}
                  </text>
                </g>
              ))}

            {labels.map((xLbl, idx) => (
              <text
                key={`${xLbl}-${idx}`}
                x={computedChart.toX(idx)}
                y={safeHeight - 8}
                textAnchor="middle"
                className="ms-area-chart__axis-label"
              >
                {formatX(xLbl, idx)}
              </text>
            ))}

            {computedChart.layers.map((layer) => (
              <g key={layer.id}>
                {layer.segments.map((seg, sIdx) => {
                  const areaD = buildAreaCommand(seg, stepped);
                  const lineD = buildLineCommand(
                    seg.map((p) => ({ x: p.x, y: p.yTop })),
                    stepped,
                  );
                  return (
                    <g key={`${layer.id}-seg-${sIdx}`}>
                      {areaD && (
                        <path
                          d={areaD}
                          fill={layer.color}
                          fillOpacity={stacked ? 0.42 : 0.24}
                          className="ms-area-chart__fill"
                        />
                      )}
                      {lineD && (
                        <path
                          d={lineD}
                          fill="none"
                          stroke={layer.color}
                          strokeWidth={3}
                          className="ms-area-chart__stroke"
                        />
                      )}
                    </g>
                  );
                })}

                {layer.allPoints.map((pt) => {
                  const isActive =
                    activePoint?.seriesId === pt.seriesId && activePoint.index === pt.index;
                  return (
                    <rect
                      key={`${layer.id}-pt-${pt.index}`}
                      x={pt.x - (isActive ? 5 : 4)}
                      y={pt.yTop - (isActive ? 5 : 4)}
                      width={isActive ? 10 : 8}
                      height={isActive ? 10 : 8}
                      fill={isActive ? layer.color : 'var(--ms-color-surface)'}
                      stroke={layer.color}
                      strokeWidth={2}
                      tabIndex={0}
                      role="button"
                      aria-label={`${layer.label} (${pt.xLabel}): ${pt.value}`}
                      className="ms-area-chart__point"
                      onMouseEnter={() => setActivePoint(pt)}
                      onMouseLeave={() => setActivePoint(null)}
                      onFocus={() => setActivePoint(pt)}
                      onBlur={() => setActivePoint(null)}
                    />
                  );
                })}
              </g>
            ))}
          </svg>

          {showTooltip && activePoint && (
            <div role="status" className="ms-area-chart__tooltip">
              {formatTooltip ? (
                formatTooltip(activePoint)
              ) : (
                <>
                  <strong>{activePoint.seriesLabel}</strong> · {activePoint.xLabel}:{' '}
                  <span>{activePoint.value}</span>
                  {stacked && activePoint.stackedTop !== activePoint.value && (
                    <em> (acum. {activePoint.stackedTop})</em>
                  )}
                </>
              )}
            </div>
          )}
        </div>
      )}

      {showLegend && sanitizedSeries.length > 0 && (
        <div className="ms-area-chart__legend" role="group" aria-label={`Series de ${label}`}>
          {sanitizedSeries.map((s) => {
            const hidden = hiddenSeries.includes(s.id);
            return (
              <button
                key={s.id}
                type="button"
                aria-pressed={!hidden}
                className={cx(
                  'ms-area-chart__legend-btn',
                  hidden && 'ms-area-chart__legend-btn--hidden',
                )}
                onClick={() => toggleSeries(s.id)}
              >
                <span
                  className="ms-area-chart__swatch"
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
