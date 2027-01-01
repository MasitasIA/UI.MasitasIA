'use client';

import { useEffect, type HTMLAttributes } from 'react';
import { cx } from '../../lib/cx';
import './gauge-chart.css';

export interface GaugeRange {
  /** Límite superior inclusivo para este tramo (en la misma escala de min..max). */
  upTo: number;
  color: string;
  label?: string;
}

export interface GaugeChartProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onInvalid'> {
  /** Valor actual del medidor. */
  value: number;
  min?: number;
  max?: number;
  /** Etiqueta visible debajo del valor. */
  label?: string;
  /** Sufijo de unidad (ej. "%", "ms", "°C"). */
  unit?: string;
  /** Cantidad de bloques pixelados en el arco semicircular (>= 2). */
  segments?: number;
  /** Ancho del SVG en px (por defecto 220). */
  size?: number;
  tone?: 'auto' | 'primary' | 'accent' | 'warning' | 'danger';
  /** Color activo personalizado cuando no se usan `ranges`. */
  activeColor?: string;
  /** Color de segmentos inactivos. */
  inactiveColor?: string;
  /** Rangos visuales ordenados para colorear por tramos y mostrar estado semántico. */
  ranges?: readonly GaugeRange[];
  /** Formateador opcional para el valor numérico mostrado. */
  formatValue?: (val: number) => string;
  /** Se ejecuta cuando `min`, `max`, `value` o `segments` son inválidos. */
  onInvalid?: (reason: string) => void;
}

export function validateGaugeInputs(
  value: number,
  min: number,
  max: number,
  segments: number,
): string | null {
  if (!Number.isFinite(value)) {
    return `GaugeChart recibió un value no finito (${String(value)}).`;
  }
  if (!Number.isFinite(min) || !Number.isFinite(max)) {
    return `GaugeChart requiere min (${String(min)}) y max (${String(max)}) finitos.`;
  }
  if (min >= max) {
    return `GaugeChart requiere min < max (recibido min=${min}, max=${max}).`;
  }
  if (!Number.isFinite(segments) || Math.floor(segments) < 2) {
    return `GaugeChart requiere al menos 2 segmentos (recibido ${String(segments)}).`;
  }
  return null;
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
  activeColor: customActiveColor,
  inactiveColor = 'var(--ms-color-bg-subtle)',
  ranges,
  formatValue,
  onInvalid,
  className,
  ...rest
}: GaugeChartProps) {
  const validationError = validateGaugeInputs(value, min, max, segments);

  useEffect(() => {
    if (validationError) {
      onInvalid?.(validationError);
    }
  }, [onInvalid, validationError]);

  if (validationError) {
    return (
      <div
        role="alert"
        aria-label={`${label}: configuración inválida`}
        className={cx('ms-gauge', 'ms-gauge--invalid', className)}
        {...rest}
      >
        <strong className="ms-gauge__err-title">{label}</strong>
        <span className="ms-gauge__err-msg">{validationError}</span>
      </div>
    );
  }

  const segCount = Math.min(64, Math.floor(segments));
  const safeSize = Number.isFinite(size) && size >= 120 ? size : 220;
  const span = max - min;
  const isBelowMin = value < min;
  const isAboveMax = value > max;
  const isOutOfRange = isBelowMin || isAboveMax;
  const clamped = Math.max(min, Math.min(max, value));
  const ratio = (clamped - min) / span;
  const activeCount = Math.round(ratio * segCount);

  const sortedRanges = ranges
    ? [...ranges]
        .filter((r) => Number.isFinite(r.upTo))
        .sort((a, b) => a.upTo - b.upTo)
    : null;

  const matchedRange =
    sortedRanges && sortedRanges.length > 0
      ? (sortedRanges.find((r) => clamped <= r.upTo) ?? sortedRanges[sortedRanges.length - 1]!)
      : null;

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

  const fallbackActiveColor = customActiveColor ?? matchedRange?.color ?? colorMap[resolvedTone];

  const resolveSegmentColor = (segIdx: number): string => {
    if (!sortedRanges || sortedRanges.length === 0 || customActiveColor) {
      return fallbackActiveColor;
    }
    const segVal = min + ((segIdx + 0.5) / segCount) * span;
    const r =
      sortedRanges.find((zone) => segVal <= zone.upTo) ?? sortedRanges[sortedRanges.length - 1]!;
    return r.color;
  };

  const cxCenter = safeSize / 2;
  const cyCenter = safeSize * 0.56;
  const radius = safeSize * 0.38;
  const height = Math.round(safeSize * 0.64);
  const blockW = Math.max(6, Math.min(14, Math.round((Math.PI * radius) / (segCount * 1.45))));

  const blocks = Array.from({ length: segCount }, (_, i) => {
    const angleDeg = 180 - (i + 0.5) * (180 / segCount);
    const rad = (angleDeg * Math.PI) / 180;
    const x = cxCenter + Math.cos(rad) * radius;
    const y = cyCenter - Math.sin(rad) * radius;
    const rot = 90 - angleDeg;
    return {
      i,
      x,
      y,
      rot,
      filled: i < activeCount,
      color: resolveSegmentColor(i),
    };
  });

  const displayNumber = formatValue
    ? formatValue(value)
    : Number.isInteger(value)
      ? `${value}${unit}`
      : `${Number(value.toFixed(1))}${unit}`;

  const valueTextParts = [
    displayNumber,
    matchedRange?.label ? `(${matchedRange.label})` : null,
    isBelowMin ? `(por debajo del mínimo ${min}${unit})` : null,
    isAboveMax ? `(por encima del máximo ${max}${unit})` : null,
  ].filter(Boolean);

  return (
    <div
      role="meter"
      aria-label={label}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={clamped}
      aria-valuetext={valueTextParts.join(' ')}
      className={cx('ms-gauge', isOutOfRange && 'ms-gauge--out-of-range', className)}
      {...rest}
    >
      <svg
        width={safeSize}
        height={height}
        viewBox={`0 0 ${safeSize} ${height}`}
        aria-hidden="true"
        className="ms-gauge__svg"
      >
        {blocks.map((b) => (
          <rect
            key={b.i}
            x={b.x - blockW / 2}
            y={b.y - 10}
            width={blockW}
            height={20}
            fill={b.filled ? b.color : inactiveColor}
            stroke="var(--ms-color-border)"
            strokeWidth={2}
            transform={`rotate(${b.rot} ${b.x} ${b.y})`}
          />
        ))}
      </svg>

      <div className="ms-gauge__readout">
        <strong className="ms-gauge__value">{displayNumber}</strong>
        <span className="ms-gauge__label">{label}</span>
        {matchedRange?.label && <span className="ms-gauge__zone">{matchedRange.label}</span>}
        {isOutOfRange && (
          <span className="ms-gauge__range-warn">
            {isBelowMin ? `< mín (${min}${unit})` : `> máx (${max}${unit})`}
          </span>
        )}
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
