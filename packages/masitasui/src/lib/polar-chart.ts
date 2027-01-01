export interface PolarChartDatum {
  /** Identificador único opcional (si se omite se genera uno estable por índice). */
  id?: string;
  label: string;
  value: number;
  color?: string;
}

export interface NormalizedPolarSegment {
  uid: string;
  index: number;
  label: string;
  value: number;
  color: string;
  ratio: number;
  pct: number;
  startAngle: number;
  endAngle: number;
}

export interface NormalizedPolarResult {
  segments: NormalizedPolarSegment[];
  total: number;
  isZeroTotal: boolean;
  invalidEntries: Array<{ index: number; label: string; value: number; reason: string }>;
}

export const DEFAULT_POLAR_COLORS = [
  'var(--ms-color-chart-1)',
  'var(--ms-color-chart-2)',
  'var(--ms-color-chart-3)',
  'var(--ms-color-chart-4)',
  'var(--ms-color-chart-5)',
  'var(--ms-color-chart-6)',
] as const;

export function normalizePolarData(
  data: readonly PolarChartDatum[],
  palette: readonly string[] = DEFAULT_POLAR_COLORS,
): NormalizedPolarResult {
  const invalidEntries: NormalizedPolarResult['invalidEntries'] = [];
  const validItems: Array<{ uid: string; index: number; label: string; value: number; color: string }> = [];
  const seenIds = new Set<string>();

  data.forEach((item, idx) => {
    if (!Number.isFinite(item.value)) {
      invalidEntries.push({
        index: idx,
        label: item.label,
        value: item.value,
        reason: `Valor no finito (${String(item.value)}) en "${item.label}".`,
      });
      return;
    }
    if (item.value < 0) {
      invalidEntries.push({
        index: idx,
        label: item.label,
        value: item.value,
        reason: `Valor negativo (${item.value}) no permitido en gráfico circular ("${item.label}").`,
      });
      return;
    }

    const baseId = item.id && item.id.trim().length > 0 ? item.id.trim() : `seg-${idx}-${item.label}`;
    let uid = baseId;
    let suffix = 1;
    while (seenIds.has(uid)) {
      uid = `${baseId}-${suffix++}`;
    }
    seenIds.add(uid);

    validItems.push({
      uid,
      index: idx,
      label: item.label,
      value: item.value,
      color: item.color ?? palette[idx % palette.length] ?? DEFAULT_POLAR_COLORS[0],
    });
  });

  const total = validItems.reduce((acc, d) => acc + d.value, 0);
  const isZeroTotal = total === 0 || !Number.isFinite(total);

  let cursorAngle = 0;
  const segments: NormalizedPolarSegment[] = validItems.map((item) => {
    const ratio = isZeroTotal ? 0 : item.value / total;
    const safeRatio = Number.isFinite(ratio) ? Math.max(0, Math.min(1, ratio)) : 0;
    const pct = Number.isFinite(safeRatio) ? Math.round(safeRatio * 1000) / 10 : 0;
    const sweep = safeRatio * 360;
    const startAngle = cursorAngle;
    const endAngle = cursorAngle + sweep;
    cursorAngle = endAngle;

    return {
      ...item,
      ratio: safeRatio,
      pct,
      startAngle,
      endAngle,
    };
  });

  return {
    segments,
    total: Number.isFinite(total) ? total : 0,
    isZeroTotal,
    invalidEntries,
  };
}

function polarToCartesian(cx: number, cy: number, r: number, angleDegFromTop: number) {
  const rad = ((angleDegFromTop - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

/**
 * Genera el comando `d` SVG para un sector circular o anillo (`innerRadius = 0` para PieChart).
 */
export function describePolarSector(
  cx: number,
  cy: number,
  outerRadius: number,
  innerRadius: number,
  startAngle: number,
  endAngle: number,
): string {
  const clampedSweep = Math.min(359.999, Math.max(0, endAngle - startAngle));
  if (clampedSweep <= 0) return '';

  const actualEnd = startAngle + clampedSweep;
  const largeArc = clampedSweep > 180 ? 1 : 0;
  const outerStart = polarToCartesian(cx, cy, outerRadius, startAngle);
  const outerEnd = polarToCartesian(cx, cy, outerRadius, actualEnd);

  if (innerRadius <= 0) {
    return [
      `M ${cx} ${cy}`,
      `L ${outerStart.x.toFixed(2)} ${outerStart.y.toFixed(2)}`,
      `A ${outerRadius} ${outerRadius} 0 ${largeArc} 1 ${outerEnd.x.toFixed(2)} ${outerEnd.y.toFixed(2)}`,
      'Z',
    ].join(' ');
  }

  const innerEnd = polarToCartesian(cx, cy, innerRadius, actualEnd);
  const innerStart = polarToCartesian(cx, cy, innerRadius, startAngle);

  return [
    `M ${outerStart.x.toFixed(2)} ${outerStart.y.toFixed(2)}`,
    `A ${outerRadius} ${outerRadius} 0 ${largeArc} 1 ${outerEnd.x.toFixed(2)} ${outerEnd.y.toFixed(2)}`,
    `L ${innerEnd.x.toFixed(2)} ${innerEnd.y.toFixed(2)}`,
    `A ${innerRadius} ${innerRadius} 0 ${largeArc} 0 ${innerStart.x.toFixed(2)} ${innerStart.y.toFixed(2)}`,
    'Z',
  ].join(' ');
}
