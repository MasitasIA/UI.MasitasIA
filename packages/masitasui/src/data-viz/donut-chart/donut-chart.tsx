'use client';

import { useEffect, useMemo, useState, type HTMLAttributes, type ReactNode } from 'react';
import { cx } from '../../lib/cx';
import {
  describePolarSector,
  normalizePolarData,
  type NormalizedPolarSegment,
  type PolarChartDatum,
} from '../../lib/polar-chart';
import './donut-chart.css';

export type DonutChartDatum = PolarChartDatum;

export interface DonutChartProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onInvalid'> {
  data: readonly DonutChartDatum[];
  /** Diámetro del gráfico en px (por defecto 180). */
  size?: number;
  /** Grosor del anillo en px (por defecto 28). */
  thickness?: number;
  /** Texto descriptivo en el centro cuando no hay segmento activo. */
  centerLabel?: string;
  /** Texto mostrado cuando no hay datos o el total es 0. */
  emptyMessage?: string;
  showLegend?: boolean;
  legendPosition?: 'right' | 'bottom';
  renderLegendLabel?: (segment: NormalizedPolarSegment) => ReactNode;
  showTooltip?: boolean;
  formatTooltip?: (segment: NormalizedPolarSegment) => ReactNode;
  /** Callback notificado cuando se detectan valores inválidos (NaN, Infinity o negativos). */
  onInvalid?: (reasons: string[]) => void;
  /** Etiqueta accesible para el SVG. */
  label?: string;
}

export function DonutChart({
  data,
  size = 180,
  thickness = 28,
  centerLabel = 'TOTAL',
  emptyMessage = 'Sin datos para graficar (total 0)',
  showLegend = true,
  legendPosition = 'right',
  renderLegendLabel,
  showTooltip = true,
  formatTooltip,
  onInvalid,
  label = 'Gráfico de dona',
  className,
  ...rest
}: DonutChartProps) {
  const [activeUid, setActiveUid] = useState<string | null>(null);

  const safeSize = Number.isFinite(size) && size >= 64 ? size : 180;
  const safeThickness =
    Number.isFinite(thickness) && thickness >= 6
      ? Math.min(thickness, Math.floor(safeSize / 2) - 4)
      : 28;

  const normalized = useMemo(() => normalizePolarData(data), [data]);

  useEffect(() => {
    if (normalized.invalidEntries.length > 0) {
      onInvalid?.(normalized.invalidEntries.map((e) => e.reason));
    }
  }, [normalized.invalidEntries, onInvalid]);

  const outerR = safeSize / 2 - 6;
  const innerR = Math.max(8, outerR - safeThickness);
  const center = safeSize / 2;

  const active = useMemo(
    () => normalized.segments.find((s) => s.uid === activeUid) ?? null,
    [activeUid, normalized.segments],
  );

  return (
    <div
      className={cx(
        'ms-donut',
        legendPosition === 'bottom' && 'ms-donut--bottom',
        className,
      )}
      {...rest}
    >
      {normalized.invalidEntries.length > 0 && (
        <div role="alert" className="ms-donut__alert">
          Datos inválidos omitidos: {normalized.invalidEntries.map((e) => e.reason).join(' ')}
        </div>
      )}

      <div className="ms-donut__body">
        <div className="ms-donut__chart" style={{ width: safeSize, height: safeSize }}>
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
            <circle
              cx={center}
              cy={center}
              r={(outerR + innerR) / 2}
              fill="none"
              stroke="var(--ms-color-border-muted)"
              strokeWidth={outerR - innerR}
            />
            {!normalized.isZeroTotal &&
              normalized.segments.map((seg) => {
                if (seg.value === 0) return null;
                const isSelected = seg.uid === activeUid;
                const dPath = describePolarSector(
                  center,
                  center,
                  isSelected ? outerR + 3 : outerR,
                  innerR,
                  seg.startAngle,
                  seg.endAngle,
                );
                if (!dPath) return null;
                return (
                  <path
                    key={seg.uid}
                    d={dPath}
                    fill={seg.color}
                    stroke="var(--ms-color-surface)"
                    strokeWidth={normalized.segments.filter((s) => s.value > 0).length > 1 ? 2 : 0}
                    tabIndex={0}
                    role="button"
                    aria-label={`${seg.label}: ${seg.value} (${seg.pct}%)`}
                    aria-pressed={isSelected}
                    className={cx('ms-donut__slice', isSelected && 'ms-donut__slice--active')}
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
                );
              })}
          </svg>

          <div className="ms-donut__center" aria-live="polite">
            <strong className="ms-donut__value">
              {active ? `${active.pct}%` : normalized.total}
            </strong>
            <span className="ms-donut__label">
              {active ? active.label : normalized.isZeroTotal ? '0%' : centerLabel}
            </span>
          </div>

          {showTooltip && active && (
            <div role="status" className="ms-donut__tooltip">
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
          <p className="ms-donut__empty" role="status">
            {emptyMessage}
          </p>
        )}

        {showLegend && normalized.segments.length > 0 && (
          <ul className="ms-donut__legend" aria-label={`Leyenda de ${label}`}>
            {normalized.segments.map((seg) => {
              const isSelected = activeUid === seg.uid;
              return (
                <li key={seg.uid}>
                  <button
                    type="button"
                    aria-pressed={isSelected}
                    className={cx(
                      'ms-donut__legend-btn',
                      isSelected && 'ms-donut__legend-btn--active',
                    )}
                    onMouseEnter={() => setActiveUid(seg.uid)}
                    onMouseLeave={() => setActiveUid(null)}
                    onFocus={() => setActiveUid(seg.uid)}
                    onBlur={() => setActiveUid(null)}
                    onClick={() => setActiveUid((prev) => (prev === seg.uid ? null : seg.uid))}
                  >
                    <span className="ms-donut__swatch" style={{ backgroundColor: seg.color }} />
                    <span className="ms-donut__legend-name">
                      {renderLegendLabel ? renderLegendLabel(seg) : seg.label}
                    </span>
                    <span className="ms-donut__legend-val">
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
