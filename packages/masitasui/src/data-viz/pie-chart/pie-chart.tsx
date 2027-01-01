'use client';

import { useEffect, useMemo, useState, type HTMLAttributes, type ReactNode } from 'react';
import { cx } from '../../lib/cx';
import {
  describePolarSector,
  normalizePolarData,
  type NormalizedPolarSegment,
  type PolarChartDatum,
} from '../../lib/polar-chart';
import './pie-chart.css';

export type PieChartDatum = PolarChartDatum;

export interface PieChartProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onInvalid'> {
  data: readonly PieChartDatum[];
  /** Diámetro del gráfico en px (por defecto 188). */
  size?: number;
  /** Muestra porcentajes sobre los sectores con amplitud suficiente. */
  showPercentages?: boolean;
  /** Desplaza ligeramente hacia afuera el sector activo al seleccionarlo o enfocarlo. */
  explodeActive?: boolean;
  /** Mensaje mostrado cuando no hay datos o la suma total es 0. */
  emptyMessage?: string;
  showLegend?: boolean;
  legendPosition?: 'right' | 'bottom';
  renderLegendLabel?: (segment: NormalizedPolarSegment) => ReactNode;
  showTooltip?: boolean;
  formatTooltip?: (segment: NormalizedPolarSegment) => ReactNode;
  /** Callback ante valores inválidos (`NaN`, `Infinity` o negativos). */
  onInvalid?: (reasons: string[]) => void;
  label?: string;
}

function getSliceMidpoint(
  cxPos: number,
  cyPos: number,
  radius: number,
  startAngle: number,
  endAngle: number,
) {
  const midDeg = (startAngle + endAngle) / 2;
  const rad = ((midDeg - 90) * Math.PI) / 180;
  return {
    x: cxPos + radius * Math.cos(rad),
    y: cyPos + radius * Math.sin(rad),
    dx: Math.cos(rad),
    dy: Math.sin(rad),
  };
}

export function PieChart({
  data,
  size = 188,
  showPercentages = true,
  explodeActive = true,
  emptyMessage = 'Sin datos para graficar (total 0)',
  showLegend = true,
  legendPosition = 'right',
  renderLegendLabel,
  showTooltip = true,
  formatTooltip,
  onInvalid,
  label = 'Gráfico circular',
  className,
  ...rest
}: PieChartProps) {
  const [activeUid, setActiveUid] = useState<string | null>(null);

  const safeSize = Number.isFinite(size) && size >= 80 ? size : 188;
  const normalized = useMemo(() => normalizePolarData(data), [data]);

  useEffect(() => {
    if (normalized.invalidEntries.length > 0) {
      onInvalid?.(normalized.invalidEntries.map((e) => e.reason));
    }
  }, [normalized.invalidEntries, onInvalid]);

  const outerR = safeSize / 2 - 10;
  const center = safeSize / 2;

  const active = useMemo(
    () => normalized.segments.find((s) => s.uid === activeUid) ?? null,
    [activeUid, normalized.segments],
  );

  const positiveCount = normalized.segments.filter((s) => s.value > 0).length;

  return (
    <div
      className={cx(
        'ms-pie',
        legendPosition === 'bottom' && 'ms-pie--bottom',
        className,
      )}
      {...rest}
    >
      {normalized.invalidEntries.length > 0 && (
        <div role="alert" className="ms-pie__alert">
          Datos inválidos omitidos: {normalized.invalidEntries.map((e) => e.reason).join(' ')}
        </div>
      )}

      <div className="ms-pie__body">
        <div className="ms-pie__chart" style={{ width: safeSize, height: safeSize }}>
          <svg
            width={safeSize}
            height={safeSize}
            viewBox={`0 0 ${safeSize} ${safeSize}`}
            role={normalized.isZeroTotal ? 'img' : 'group'}
            aria-label={
              normalized.isZeroTotal
                ? `${label}: ${emptyMessage}`
                : `${label}: total ${normalized.total}`
            }
          >
            {normalized.isZeroTotal ? (
              <circle
                cx={center}
                cy={center}
                r={outerR}
                fill="var(--ms-color-bg-subtle)"
                stroke="var(--ms-color-border-muted)"
                strokeWidth={2}
                strokeDasharray="4 4"
              />
            ) : (
              normalized.segments.map((seg) => {
                if (seg.value === 0) return null;
                const isSelected = seg.uid === activeUid;
                const mid = getSliceMidpoint(
                  center,
                  center,
                  outerR * 0.62,
                  seg.startAngle,
                  seg.endAngle,
                );
                const offsetX =
                  explodeActive && isSelected && positiveCount > 1
                    ? Math.round(mid.dx * 5)
                    : 0;
                const offsetY =
                  explodeActive && isSelected && positiveCount > 1
                    ? Math.round(mid.dy * 5)
                    : 0;

                const dPath =
                  positiveCount === 1
                    ? ''
                    : describePolarSector(
                        center + offsetX,
                        center + offsetY,
                        outerR,
                        0,
                        seg.startAngle,
                        seg.endAngle,
                      );

                return (
                  <g key={seg.uid}>
                    {positiveCount === 1 ? (
                      <circle
                        cx={center}
                        cy={center}
                        r={outerR}
                        fill={seg.color}
                        stroke="var(--ms-color-border)"
                        strokeWidth={2}
                        tabIndex={0}
                        role="button"
                        aria-label={`${seg.label}: ${seg.value} (100%)`}
                        aria-pressed={isSelected}
                        className={cx('ms-pie__slice', isSelected && 'ms-pie__slice--active')}
                        onMouseEnter={() => setActiveUid(seg.uid)}
                        onMouseLeave={() => setActiveUid(null)}
                        onFocus={() => setActiveUid(seg.uid)}
                        onBlur={() => setActiveUid(null)}
                      />
                    ) : (
                      dPath && (
                        <path
                          d={dPath}
                          fill={seg.color}
                          stroke="var(--ms-color-border)"
                          strokeWidth={2}
                          tabIndex={0}
                          role="button"
                          aria-label={`${seg.label}: ${seg.value} (${seg.pct}%)`}
                          aria-pressed={isSelected}
                          className={cx('ms-pie__slice', isSelected && 'ms-pie__slice--active')}
                          onMouseEnter={() => setActiveUid(seg.uid)}
                          onMouseLeave={() => setActiveUid(null)}
                          onFocus={() => setActiveUid(seg.uid)}
                          onBlur={() => setActiveUid(null)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              setActiveUid((prev) => (prev === seg.uid ? null : seg.uid));
                            }
                          }}
                        />
                      )
                    )}

                    {showPercentages && seg.pct >= 9 && (
                      <text
                        x={positiveCount === 1 ? center : Math.round(mid.x + offsetX)}
                        y={positiveCount === 1 ? center + 4 : Math.round(mid.y + offsetY + 4)}
                        textAnchor="middle"
                        className="ms-pie__pct"
                        aria-hidden="true"
                      >
                        {Math.round(seg.pct)}%
                      </text>
                    )}
                  </g>
                );
              })
            )}
          </svg>

          {showTooltip && active && (
            <div role="status" className="ms-pie__tooltip">
              {formatTooltip ? (
                formatTooltip(active)
              ) : (
                <>
                  <strong>{active.label}</strong>: {active.value} ({active.pct}%)
                </>
              )}
            </div>
          )}
        </div>

        {normalized.isZeroTotal && (
          <p className="ms-pie__empty" role="status">
            {emptyMessage}
          </p>
        )}

        {showLegend && normalized.segments.length > 0 && (
          <ul className="ms-pie__legend" aria-label={`Leyenda de ${label}`}>
            {normalized.segments.map((seg) => {
              const isSelected = activeUid === seg.uid;
              return (
                <li key={seg.uid}>
                  <button
                    type="button"
                    aria-pressed={isSelected}
                    className={cx(
                      'ms-pie__legend-btn',
                      isSelected && 'ms-pie__legend-btn--active',
                    )}
                    onMouseEnter={() => setActiveUid(seg.uid)}
                    onMouseLeave={() => setActiveUid(null)}
                    onFocus={() => setActiveUid(seg.uid)}
                    onBlur={() => setActiveUid(null)}
                    onClick={() => setActiveUid((prev) => (prev === seg.uid ? null : seg.uid))}
                  >
                    <span className="ms-pie__swatch" style={{ backgroundColor: seg.color }} />
                    <span className="ms-pie__legend-name">
                      {renderLegendLabel ? renderLegendLabel(seg) : seg.label}
                    </span>
                    <span className="ms-pie__legend-val">
                      {seg.value} ({seg.pct}%)
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
