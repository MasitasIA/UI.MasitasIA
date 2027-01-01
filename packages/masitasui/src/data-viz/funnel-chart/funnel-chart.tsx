'use client';

import { useEffect, useMemo, useState, type HTMLAttributes, type ReactNode } from 'react';
import { cx } from '../../lib/cx';
import './funnel-chart.css';

export interface FunnelStage {
  id?: string;
  label: string;
  value: number;
  color?: string;
}

export interface NormalizedFunnelStage {
  uid: string;
  index: number;
  label: string;
  value: number;
  color: string;
  /** Porcentaje respecto a la primera etapa del embudo (0..100+). */
  pctOfInitial: number;
  /** Porcentaje de conversión respecto a la etapa inmediata anterior. */
  stepConversionPct: number;
  /** Ancho o alto proporcional normalizado para representación visual (0.14..1). */
  visualRatio: number;
}

export interface FunnelChartProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onInvalid'> {
  stages: readonly FunnelStage[];
  /** Orientación del embudo (`'vertical'` de arriba hacia abajo o `'horizontal'` de izquierda a derecha). */
  orientation?: 'vertical' | 'horizontal';
  /** Muestra la tasa de conversión paso a paso entre etapas consecutivas. */
  showConversion?: boolean;
  /** Muestra porcentajes respecto a la etapa inicial junto al valor absoluto. */
  showPercentage?: boolean;
  /** Formateador personalizado para la etiqueta principal de cada etapa. */
  formatStageLabel?: (stage: NormalizedFunnelStage) => ReactNode;
  /** Formateador personalizado para el valor mostrado en cada etapa. */
  formatValue?: (value: number, stage: NormalizedFunnelStage) => ReactNode;
  showTooltip?: boolean;
  formatTooltip?: (stage: NormalizedFunnelStage) => ReactNode;
  emptyMessage?: string;
  /** Callback ante etapas con valores `NaN`, `Infinity` o negativos. */
  onInvalid?: (reasons: string[]) => void;
  label?: string;
}

const DEFAULT_FUNNEL_COLORS = [
  'var(--ms-color-chart-1)',
  'var(--ms-color-chart-2)',
  'var(--ms-color-chart-3)',
  'var(--ms-color-chart-4)',
  'var(--ms-color-chart-5)',
  'var(--ms-color-chart-6)',
] as const;

export function FunnelChart({
  stages,
  orientation = 'vertical',
  showConversion = true,
  showPercentage = true,
  formatStageLabel,
  formatValue,
  showTooltip = true,
  formatTooltip,
  emptyMessage = 'Sin etapas válidas para el embudo.',
  onInvalid,
  label = 'Gráfico de embudo',
  className,
  ...rest
}: FunnelChartProps) {
  const [activeUid, setActiveUid] = useState<string | null>(null);

  const { normalizedStages, invalidReasons, isAllZero } = useMemo(() => {
    const reasons: string[] = [];
    const validRaw: Array<{ uid: string; index: number; label: string; value: number; color: string }> = [];
    const seen = new Set<string>();

    stages.forEach((st, idx) => {
      if (!Number.isFinite(st.value)) {
        reasons.push(`Valor no finito (${String(st.value)}) en etapa "${st.label}".`);
        return;
      }
      if (st.value < 0) {
        reasons.push(`Valor negativo (${st.value}) no permitido en etapa "${st.label}".`);
        return;
      }
      const baseId = st.id && st.id.trim() ? st.id.trim() : `stage-${idx}-${st.label}`;
      let uid = baseId;
      let n = 1;
      while (seen.has(uid)) {
        uid = `${baseId}-${n++}`;
      }
      seen.add(uid);
      validRaw.push({
        uid,
        index: idx,
        label: st.label,
        value: st.value,
        color: st.color ?? DEFAULT_FUNNEL_COLORS[idx % DEFAULT_FUNNEL_COLORS.length]!,
      });
    });

    const maxVal = validRaw.reduce((acc, s) => Math.max(acc, s.value), 0);
    const initialVal = validRaw[0]?.value ?? 0;
    const allZero = validRaw.length === 0 || maxVal === 0;

    const list: NormalizedFunnelStage[] = validRaw.map((item, i) => {
      const prevVal = i === 0 ? item.value : (validRaw[i - 1]?.value ?? 0);
      const pctOfInitial =
        initialVal > 0 ? Math.round((item.value / initialVal) * 1000) / 10 : 0;
      const stepConversionPct =
        i === 0
          ? 100
          : prevVal > 0
            ? Math.round((item.value / prevVal) * 1000) / 10
            : 0;
      const rawRatio = maxVal > 0 ? item.value / maxVal : 0;
      const steppedRatio =
        item.value === 0 ? 0.14 : Math.max(0.18, Math.round(rawRatio * 20) / 20);

      return {
        ...item,
        pctOfInitial: Number.isFinite(pctOfInitial) ? pctOfInitial : 0,
        stepConversionPct: Number.isFinite(stepConversionPct) ? stepConversionPct : 0,
        visualRatio: Math.min(1, steppedRatio),
      };
    });

    return { normalizedStages: list, invalidReasons: reasons, isAllZero: allZero };
  }, [stages]);

  useEffect(() => {
    if (invalidReasons.length > 0) {
      onInvalid?.(invalidReasons);
    }
  }, [invalidReasons, onInvalid]);

  const activeStage = useMemo(
    () => normalizedStages.find((s) => s.uid === activeUid) ?? null,
    [activeUid, normalizedStages],
  );

  return (
    <div
      className={cx(
        'ms-funnel',
        orientation === 'horizontal' ? 'ms-funnel--horizontal' : 'ms-funnel--vertical',
        className,
      )}
      role="region"
      aria-label={label}
      {...rest}
    >
      {invalidReasons.length > 0 && (
        <div role="alert" className="ms-funnel__alert">
          Datos inválidos omitidos: {invalidReasons.join(' ')}
        </div>
      )}

      {normalizedStages.length === 0 || isAllZero ? (
        <div className="ms-funnel__empty" role="status">
          {emptyMessage}
        </div>
      ) : (
        <ol className="ms-funnel__list">
          {normalizedStages.map((st, idx) => {
            const isSelected = st.uid === activeUid;
            const sizePct = `${Math.round(st.visualRatio * 100)}%`;

            return (
              <li key={st.uid} className="ms-funnel__entry">
                {showConversion && idx > 0 && (
                  <div
                    className="ms-funnel__conversion"
                    aria-label={`Conversión desde etapa anterior: ${st.stepConversionPct}%`}
                  >
                    <span aria-hidden="true">
                      {orientation === 'horizontal' ? '▶' : '▼'}
                    </span>{' '}
                    {st.stepConversionPct}% conv.
                  </div>
                )}

                <button
                  type="button"
                  aria-pressed={isSelected}
                  className={cx(
                    'ms-funnel__stage-btn',
                    isSelected && 'ms-funnel__stage-btn--active',
                  )}
                  onMouseEnter={() => setActiveUid(st.uid)}
                  onMouseLeave={() => setActiveUid(null)}
                  onFocus={() => setActiveUid(st.uid)}
                  onBlur={() => setActiveUid(null)}
                  onClick={() => setActiveUid((prev) => (prev === st.uid ? null : st.uid))}
                >
                  <div className="ms-funnel__track">
                    <div
                      className="ms-funnel__bar"
                      style={
                        orientation === 'horizontal'
                          ? { height: sizePct, backgroundColor: st.color }
                          : { width: sizePct, backgroundColor: st.color }
                      }
                    />
                  </div>

                  <div className="ms-funnel__meta">
                    <span className="ms-funnel__stage-name">
                      {formatStageLabel ? formatStageLabel(st) : st.label}
                    </span>
                    <span className="ms-funnel__stage-val">
                      {formatValue ? (
                        formatValue(st.value, st)
                      ) : (
                        <>
                          <strong>{st.value}</strong>
                          {showPercentage && <span> ({st.pctOfInitial}%)</span>}
                        </>
                      )}
                    </span>
                  </div>
                </button>
              </li>
            );
          })}
        </ol>
      )}

      {showTooltip && activeStage && (
        <div role="status" className="ms-funnel__tooltip">
          {formatTooltip ? (
            formatTooltip(activeStage)
          ) : (
            <>
              <strong>{activeStage.label}</strong>: {activeStage.value} ({activeStage.pctOfInitial}
              % del inicio
              {activeStage.index > 0 ? ` · ${activeStage.stepConversionPct}% paso previo` : ''})
            </>
          )}
        </div>
      )}
    </div>
  );
}
