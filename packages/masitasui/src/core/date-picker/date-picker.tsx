'use client';

import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type HTMLAttributes,
  type KeyboardEvent,
} from 'react';
import { cornerClasses, type CornerStyle, type PixelBorderStyle } from '../../lib/corners';
import { cx } from '../../lib/cx';
import { useControllableState } from '../../lib/use-controllable-state';
import { PixelIcon } from '../../pixel-art/pixel-icon/pixel-icon';
import './date-picker.css';

export interface DateRange {
  start: string;
  end: string;
}

export interface DatePickerProps
  extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange' | 'onInvalid'> {
  /** Modo de selección: fecha única o rango de fechas (`start` y `end`). */
  mode?: 'single' | 'range';
  /** Fecha seleccionada en formato ISO `YYYY-MM-DD` (modo `single`). */
  value?: string;
  defaultValue?: string;
  onValueChange?: (isoDate: string) => void;
  /** Rango seleccionado `{ start, end }` en formato ISO `YYYY-MM-DD` (modo `range`). */
  rangeValue?: DateRange;
  defaultRangeValue?: DateRange;
  onRangeChange?: (range: DateRange) => void;
  /** Fecha mínima permitida (`YYYY-MM-DD`). */
  minDate?: string;
  /** Alias retrocompatible de `minDate`. */
  min?: string;
  /** Fecha máxima permitida (`YYYY-MM-DD`). */
  maxDate?: string;
  /** Alias retrocompatible de `maxDate`. */
  max?: string;
  /** Lista de fechas ISO deshabilitadas o predicado `(isoDate) => boolean`. */
  disabledDates?: readonly string[] | ((isoDate: string) => boolean);
  /** Primer día de la semana (`0` = domingo, `1` = lunes). Por defecto se infiere de `locale`. */
  firstDayOfWeek?: 0 | 1;
  placeholder?: string;
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  invalid?: boolean;
  corners?: CornerStyle;
  borderStyle?: PixelBorderStyle;
  locale?: string;
  /** Callback ejecutado cuando alguna prop de fecha es inválida (ej. `2026-02-31` o `minDate > maxDate`). */
  onInvalid?: (reason: string) => void;
  /** Etiqueta accesible para el control. */
  label?: string;
}

/**
 * Parsea y valida estrictamente una fecha ISO `YYYY-MM-DD`, comprobando años bisiestos
 * y cantidad real de días del mes (rechaza p. ej. `2026-02-31` o `2025-02-29`).
 */
export function parseIsoDate(iso?: string): { y: number; m: number; d: number } | null {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  const parts = iso.split('-');
  const y = Number(parts[0]);
  const m = Number(parts[1]);
  const d = Number(parts[2]);
  if (!Number.isInteger(y) || !Number.isInteger(m) || !Number.isInteger(d)) return null;
  if (m < 1 || m > 12 || d < 1 || d > 31) return null;

  const dt = new Date(y, m - 1, d);
  dt.setFullYear(y);
  if (dt.getFullYear() !== y || dt.getMonth() !== m - 1 || dt.getDate() !== d) {
    return null;
  }
  return { y, m: m - 1, d };
}

export function isValidIsoDate(iso?: string): boolean {
  return parseIsoDate(iso) !== null;
}

function toIso(y: number, m: number, d: number): string {
  const yyyy = String(y).padStart(4, '0');
  const mm = String(m + 1).padStart(2, '0');
  const dd = String(d).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

function todayIso(): string {
  const now = new Date();
  return toIso(now.getFullYear(), now.getMonth(), now.getDate());
}

function inferFirstDayOfWeek(locale: string): 0 | 1 {
  try {
    const loc = new Intl.Locale(locale) as Intl.Locale & {
      getWeekInfo?: () => { firstDay?: number };
      weekInfo?: { firstDay?: number };
    };
    const info = loc.getWeekInfo?.() ?? loc.weekInfo;
    if (info?.firstDay === 7 || info?.firstDay === 0) return 0;
    if (info?.firstDay === 1) return 1;
  } catch {
    // Fallback por prefijo de idioma/región
  }
  return /^(en-US|en-CA|ja|ko|zh-TW|pt-BR|he|ar)/i.test(locale) ? 0 : 1;
}

function buildLocalizedWeekdays(locale: string, firstDay: 0 | 1): string[] {
  // 2024-01-07 fue domingo (0), 2024-01-08 lunes (1)
  const baseSunday = new Date(2024, 0, 7);
  let fmt: Intl.DateTimeFormat;
  try {
    fmt = new Intl.DateTimeFormat(locale, { weekday: 'short' });
  } catch {
    fmt = new Intl.DateTimeFormat('es-ES', { weekday: 'short' });
  }
  return Array.from({ length: 7 }, (_, i) => {
    const dayIndex = (firstDay + i) % 7;
    const d = new Date(baseSunday.getFullYear(), baseSunday.getMonth(), baseSunday.getDate() + dayIndex);
    return fmt.format(d).replace(/\.$/, '').slice(0, 3);
  });
}

function formatDisplay(iso: string, locale: string): string {
  const p = parseIsoDate(iso);
  if (!p) return '';
  const dt = new Date(p.y, p.m, p.d);
  dt.setFullYear(p.y);
  try {
    return new Intl.DateTimeFormat(locale, {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }).format(dt);
  } catch {
    return iso;
  }
}

function formatMonthTitle(y: number, m: number, locale: string): string {
  const dt = new Date(y, m, 1);
  dt.setFullYear(y);
  try {
    return new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' }).format(dt);
  } catch {
    return `${y}-${String(m + 1).padStart(2, '0')}`;
  }
}

export function DatePicker({
  mode = 'single',
  value,
  defaultValue = '',
  onValueChange,
  rangeValue,
  defaultRangeValue = { start: '', end: '' },
  onRangeChange,
  minDate,
  min,
  maxDate,
  max,
  disabledDates,
  firstDayOfWeek,
  placeholder,
  size = 'md',
  disabled = false,
  invalid = false,
  corners,
  borderStyle,
  locale = 'es-ES',
  onInvalid,
  label = 'Seleccionar fecha',
  className,
  ...rest
}: DatePickerProps) {
  const effectiveMin = minDate ?? min;
  const effectiveMax = maxDate ?? max;
  const resolvedPlaceholder =
    placeholder ?? (mode === 'range' ? 'Elegir rango de fechas…' : 'Elegir fecha…');

  const [selectedSingle, setSelectedSingle] = useControllableState<string>({
    value,
    defaultValue,
    onChange: onValueChange,
  });

  const [selectedRange, setSelectedRange] = useControllableState<DateRange>({
    value: rangeValue,
    defaultValue: defaultRangeValue,
    onChange: onRangeChange,
  });

  const propError = useMemo<string | null>(() => {
    if (effectiveMin && !isValidIsoDate(effectiveMin)) {
      return `minDate inválida: "${effectiveMin}".`;
    }
    if (effectiveMax && !isValidIsoDate(effectiveMax)) {
      return `maxDate inválida: "${effectiveMax}".`;
    }
    if (effectiveMin && effectiveMax && effectiveMin > effectiveMax) {
      return `minDate (${effectiveMin}) no puede ser posterior a maxDate (${effectiveMax}).`;
    }
    if (mode === 'single' && selectedSingle && !isValidIsoDate(selectedSingle)) {
      return `Fecha inválida: "${selectedSingle}".`;
    }
    if (mode === 'range') {
      if (selectedRange.start && !isValidIsoDate(selectedRange.start)) {
        return `Fecha inicial inválida: "${selectedRange.start}".`;
      }
      if (selectedRange.end && !isValidIsoDate(selectedRange.end)) {
        return `Fecha final inválida: "${selectedRange.end}".`;
      }
      if (
        selectedRange.start &&
        selectedRange.end &&
        selectedRange.start > selectedRange.end
      ) {
        return `El inicio del rango (${selectedRange.start}) supera al fin (${selectedRange.end}).`;
      }
    }
    return null;
  }, [effectiveMax, effectiveMin, mode, selectedRange.end, selectedRange.start, selectedSingle]);

  useEffect(() => {
    if (propError) {
      onInvalid?.(propError);
    }
  }, [onInvalid, propError]);

  const anchorIso = mode === 'range' ? selectedRange.start : selectedSingle;
  const initialDate = parseIsoDate(anchorIso) ?? parseIsoDate(effectiveMin) ?? parseIsoDate(todayIso())!;
  const [open, setOpen] = useState(false);
  const [viewYear, setViewYear] = useState(initialDate.y);
  const [viewMonth, setViewMonth] = useState(initialDate.m);
  const [hoverIso, setHoverIso] = useState<string | null>(null);

  const rootRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const popoverId = useId();

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const isDateDisabled = useMemo(() => {
    const disabledSet = Array.isArray(disabledDates) ? new Set(disabledDates) : null;
    const predicate = typeof disabledDates === 'function' ? disabledDates : null;
    const validMin = effectiveMin && isValidIsoDate(effectiveMin) ? effectiveMin : null;
    const validMax = effectiveMax && isValidIsoDate(effectiveMax) ? effectiveMax : null;

    return (iso: string): boolean => {
      if (!isValidIsoDate(iso)) return true;
      if (validMin && iso < validMin) return true;
      if (validMax && iso > validMax) return true;
      if (disabledSet?.has(iso)) return true;
      if (predicate?.(iso)) return true;
      return false;
    };
  }, [disabledDates, effectiveMax, effectiveMin]);

  const resolvedFirstDay = firstDayOfWeek ?? inferFirstDayOfWeek(locale);
  const weekdayLabels = useMemo(
    () => buildLocalizedWeekdays(locale, resolvedFirstDay),
    [locale, resolvedFirstDay],
  );

  const cells = useMemo(() => {
    const first = new Date(viewYear, viewMonth, 1);
    first.setFullYear(viewYear);
    const startOffset = (first.getDay() - resolvedFirstDay + 7) % 7;
    const lastDay = new Date(viewYear, viewMonth + 1, 0);
    lastDay.setFullYear(viewYear);
    const daysInMonth = lastDay.getDate();

    const list: Array<{ iso: string | null; day: number | null; disabled: boolean }> = [];
    for (let i = 0; i < startOffset; i++) {
      list.push({ iso: null, day: null, disabled: true });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const iso = toIso(viewYear, viewMonth, d);
      list.push({ iso, day: d, disabled: isDateDisabled(iso) });
    }
    return list;
  }, [isDateDisabled, resolvedFirstDay, viewMonth, viewYear]);

  const shiftMonth = (deltaMonths: number) => {
    const totalMonths = viewYear * 12 + viewMonth + deltaMonths;
    const nextYear = Math.floor(totalMonths / 12);
    const nextMonth = ((totalMonths % 12) + 12) % 12;
    if (nextYear < 100 || nextYear > 9999) return;
    setViewYear(nextYear);
    setViewMonth(nextMonth);
  };

  const selectIso = (iso: string) => {
    if (isDateDisabled(iso)) return;
    if (mode === 'single') {
      setSelectedSingle(iso);
      setOpen(false);
      triggerRef.current?.focus();
      return;
    }

    // Modo rango
    const hasCompleteRange = Boolean(selectedRange.start && selectedRange.end);
    if (!selectedRange.start || hasCompleteRange) {
      setSelectedRange({ start: iso, end: '' });
      return;
    }

    const [a, b] = selectedRange.start <= iso ? [selectedRange.start, iso] : [iso, selectedRange.start];
    setSelectedRange({ start: a, end: b });
    setHoverIso(null);
    setOpen(false);
    triggerRef.current?.focus();
  };

  const handleGridKeyDown = (e: KeyboardEvent<HTMLButtonElement>, iso: string) => {
    const deltaMap: Record<string, number> = {
      ArrowLeft: -1,
      ArrowRight: 1,
      ArrowUp: -7,
      ArrowDown: 7,
    };
    const delta = deltaMap[e.key];
    if (!delta) return;
    e.preventDefault();
    const p = parseIsoDate(iso);
    if (!p) return;
    const nextDate = new Date(p.y, p.m, p.d + delta);
    const nextIso = toIso(nextDate.getFullYear(), nextDate.getMonth(), nextDate.getDate());
    setViewYear(nextDate.getFullYear());
    setViewMonth(nextDate.getMonth());
    requestAnimationFrame(() => {
      const btn = rootRef.current?.querySelector<HTMLButtonElement>(
        `button[data-date="${nextIso}"]`,
      );
      btn?.focus();
    });
  };

  const today = todayIso();
  const hasError = invalid || Boolean(propError);

  const triggerText = useMemo(() => {
    if (mode === 'single') {
      return isValidIsoDate(selectedSingle) ? formatDisplay(selectedSingle, locale) : '';
    }
    const sOk = isValidIsoDate(selectedRange.start);
    const eOk = isValidIsoDate(selectedRange.end);
    if (sOk && eOk) {
      return `${formatDisplay(selectedRange.start, locale)} — ${formatDisplay(selectedRange.end, locale)}`;
    }
    if (sOk) {
      return `${formatDisplay(selectedRange.start, locale)} — …`;
    }
    return '';
  }, [locale, mode, selectedRange.end, selectedRange.start, selectedSingle]);

  const previewRange = useMemo(() => {
    if (mode !== 'range') return null;
    if (selectedRange.start && selectedRange.end) {
      return { start: selectedRange.start, end: selectedRange.end };
    }
    if (selectedRange.start && hoverIso) {
      return selectedRange.start <= hoverIso
        ? { start: selectedRange.start, end: hoverIso }
        : { start: hoverIso, end: selectedRange.start };
    }
    return null;
  }, [hoverIso, mode, selectedRange.end, selectedRange.start]);

  const hasSelection =
    mode === 'single'
      ? Boolean(selectedSingle)
      : Boolean(selectedRange.start || selectedRange.end);

  return (
    <div
      ref={rootRef}
      className={cx(
        'ms-datepicker',
        `ms-datepicker--${size}`,
        hasError && 'ms-datepicker--invalid',
        disabled && 'ms-datepicker--disabled',
        cornerClasses(corners, borderStyle),
        className,
      )}
      {...rest}
    >
      <button
        ref={triggerRef}
        type="button"
        disabled={disabled}
        aria-label={label}
        aria-expanded={open}
        aria-controls={open ? popoverId : undefined}
        aria-haspopup="dialog"
        aria-invalid={hasError || undefined}
        className="ms-datepicker__trigger"
        onClick={() => {
          if (disabled) return;
          if (!open) {
            const target =
              parseIsoDate(mode === 'range' ? selectedRange.start : selectedSingle) ??
              (effectiveMin ? parseIsoDate(effectiveMin) : null) ??
              parseIsoDate(today)!;
            setViewYear(target.y);
            setViewMonth(target.m);
          }
          setOpen((v) => !v);
        }}
      >
        <span className={cx('ms-datepicker__value', !triggerText && 'ms-datepicker__placeholder')}>
          {triggerText || resolvedPlaceholder}
        </span>
        <PixelIcon name="chevron-down" size={14} />
      </button>

      {propError && (
        <div role="alert" className="ms-datepicker__error">
          {propError}
        </div>
      )}

      {open && (
        <div
          id={popoverId}
          role="dialog"
          aria-label="Calendario"
          className="ms-datepicker__popover"
        >
          <div className="ms-datepicker__header">
            <div className="ms-datepicker__nav-group">
              <button
                type="button"
                className="ms-datepicker__nav"
                aria-label="Año anterior"
                onClick={() => shiftMonth(-12)}
              >
                «
              </button>
              <button
                type="button"
                className="ms-datepicker__nav"
                aria-label="Mes anterior"
                onClick={() => shiftMonth(-1)}
              >
                <PixelIcon name="chevron-left" size={13} />
              </button>
            </div>

            <span className="ms-datepicker__month">
              {formatMonthTitle(viewYear, viewMonth, locale)}
            </span>

            <div className="ms-datepicker__nav-group">
              <button
                type="button"
                className="ms-datepicker__nav"
                aria-label="Mes siguiente"
                onClick={() => shiftMonth(1)}
              >
                <PixelIcon name="chevron-right" size={13} />
              </button>
              <button
                type="button"
                className="ms-datepicker__nav"
                aria-label="Año siguiente"
                onClick={() => shiftMonth(12)}
              >
                »
              </button>
            </div>
          </div>

          <div className="ms-datepicker__weekdays" aria-hidden="true">
            {weekdayLabels.map((w, i) => (
              <span key={`${w}-${i}`}>{w}</span>
            ))}
          </div>

          <div
            className="ms-datepicker__grid"
            role="group"
            aria-label="Días del mes"
            onMouseLeave={() => setHoverIso(null)}
          >
            {cells.map((cell, idx) => {
              if (cell.iso === null) {
                return <span key={`empty-${idx}`} className="ms-datepicker__empty" />;
              }
              const iso = cell.iso;
              const isSelected =
                mode === 'single'
                  ? iso === selectedSingle
                  : iso === selectedRange.start || iso === selectedRange.end;
              const isInRange =
                previewRange !== null && iso > previewRange.start && iso < previewRange.end;

              return (
                <button
                  key={iso}
                  type="button"
                  data-date={iso}
                  disabled={cell.disabled}
                  aria-pressed={isSelected}
                  aria-current={iso === today ? 'date' : undefined}
                  aria-label={formatDisplay(iso, locale)}
                  className={cx(
                    'ms-datepicker__day',
                    isInRange && 'ms-datepicker__day--in-range',
                    isSelected && 'ms-datepicker__day--selected',
                    iso === today && 'ms-datepicker__day--today',
                  )}
                  onMouseEnter={() => {
                    if (mode === 'range' && selectedRange.start && !selectedRange.end) {
                      setHoverIso(iso);
                    }
                  }}
                  onKeyDown={(e) => handleGridKeyDown(e, iso)}
                  onClick={() => selectIso(iso)}
                >
                  {cell.day}
                </button>
              );
            })}
          </div>

          <div className="ms-datepicker__footer">
            <button
              type="button"
              className="ms-datepicker__action"
              disabled={isDateDisabled(today)}
              onClick={() => {
                const t = parseIsoDate(today)!;
                setViewYear(t.y);
                setViewMonth(t.m);
                selectIso(today);
              }}
            >
              Hoy
            </button>
            {hasSelection && (
              <button
                type="button"
                className="ms-datepicker__action"
                onClick={() => {
                  if (mode === 'single') setSelectedSingle('');
                  else setSelectedRange({ start: '', end: '' });
                  setHoverIso(null);
                  setOpen(false);
                }}
              >
                Limpiar
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
