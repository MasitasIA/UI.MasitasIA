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
import { cx } from '../../lib/cx';
import { useControllableState } from '../../lib/use-controllable-state';
import { PixelIcon } from '../../pixel-art/pixel-icon/pixel-icon';
import './date-picker.css';

export interface DatePickerProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange'> {
  /** Fecha seleccionada en formato ISO `YYYY-MM-DD`. */
  value?: string;
  defaultValue?: string;
  onValueChange?: (isoDate: string) => void;
  /** Fecha mínima permitida (`YYYY-MM-DD`). */
  min?: string;
  /** Fecha máxima permitida (`YYYY-MM-DD`). */
  max?: string;
  placeholder?: string;
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  invalid?: boolean;
  locale?: string;
  /** Etiqueta accesible para el control. */
  label?: string;
}

const WEEKDAYS = ['Lu', 'Ma', 'Mi', 'Ju', 'Vi', 'Sá', 'Do'];

function parseIso(iso?: string): { y: number; m: number; d: number } | null {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  const [y, m, d] = iso.split('-').map(Number);
  if (!y || !m || !d || m < 1 || m > 12 || d < 1 || d > 31) return null;
  return { y, m: m - 1, d };
}

function toIso(y: number, m: number, d: number): string {
  const mm = String(m + 1).padStart(2, '0');
  const dd = String(d).padStart(2, '0');
  return `${y}-${mm}-${dd}`;
}

function todayIso(): string {
  const now = new Date();
  return toIso(now.getFullYear(), now.getMonth(), now.getDate());
}

function formatDisplay(iso: string, locale: string): string {
  const p = parseIso(iso);
  if (!p) return '';
  try {
    return new Intl.DateTimeFormat(locale, {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }).format(new Date(p.y, p.m, p.d));
  } catch {
    return iso;
  }
}

function formatMonthTitle(y: number, m: number, locale: string): string {
  try {
    return new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' }).format(
      new Date(y, m, 1),
    );
  } catch {
    return `${y}-${String(m + 1).padStart(2, '0')}`;
  }
}

export function DatePicker({
  value,
  defaultValue = '',
  onValueChange,
  min,
  max,
  placeholder = 'Elegir fecha…',
  size = 'md',
  disabled = false,
  invalid = false,
  locale = 'es-ES',
  label = 'Seleccionar fecha',
  className,
  ...rest
}: DatePickerProps) {
  const [selected, setSelected] = useControllableState<string>({
    value,
    defaultValue,
    onChange: onValueChange,
  });

  const initialDate = parseIso(selected) ?? parseIso(todayIso())!;
  const [open, setOpen] = useState(false);
  const [viewYear, setViewYear] = useState(initialDate.y);
  const [viewMonth, setViewMonth] = useState(initialDate.m);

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

  const cells = useMemo(() => {
    const first = new Date(viewYear, viewMonth, 1);
    const startOffset = (first.getDay() + 6) % 7; // Lunes = 0
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const list: Array<{ iso: string | null; day: number | null; disabled: boolean }> = [];

    for (let i = 0; i < startOffset; i++) {
      list.push({ iso: null, day: null, disabled: true });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const iso = toIso(viewYear, viewMonth, d);
      const isDisabled = Boolean((min && iso < min) || (max && iso > max));
      list.push({ iso, day: d, disabled: isDisabled });
    }
    return list;
  }, [max, min, viewMonth, viewYear]);

  const shiftMonth = (delta: number) => {
    const next = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(next.getFullYear());
    setViewMonth(next.getMonth());
  };

  const selectIso = (iso: string) => {
    if ((min && iso < min) || (max && iso > max)) return;
    setSelected(iso);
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
    const p = parseIso(iso);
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

  return (
    <div
      ref={rootRef}
      className={cx(
        'ms-datepicker',
        `ms-datepicker--${size}`,
        invalid && 'ms-datepicker--invalid',
        disabled && 'ms-datepicker--disabled',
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
        aria-invalid={invalid || undefined}
        className="ms-datepicker__trigger"
        onClick={() => {
          if (disabled) return;
          if (!open) {
            const p = parseIso(selected) ?? parseIso(today)!;
            setViewYear(p.y);
            setViewMonth(p.m);
          }
          setOpen((v) => !v);
        }}
      >
        <span className={cx('ms-datepicker__value', !selected && 'ms-datepicker__placeholder')}>
          {selected ? formatDisplay(selected, locale) : placeholder}
        </span>
        <PixelIcon name="chevron-down" size={14} />
      </button>

      {open && (
        <div
          id={popoverId}
          role="dialog"
          aria-label="Calendario"
          className="ms-datepicker__popover"
        >
          <div className="ms-datepicker__header">
            <button
              type="button"
              className="ms-datepicker__nav"
              aria-label="Mes anterior"
              onClick={() => shiftMonth(-1)}
            >
              <PixelIcon name="chevron-left" size={14} />
            </button>
            <span className="ms-datepicker__month">
              {formatMonthTitle(viewYear, viewMonth, locale)}
            </span>
            <button
              type="button"
              className="ms-datepicker__nav"
              aria-label="Mes siguiente"
              onClick={() => shiftMonth(1)}
            >
              <PixelIcon name="chevron-right" size={14} />
            </button>
          </div>

          <div className="ms-datepicker__weekdays" aria-hidden="true">
            {WEEKDAYS.map((w) => (
              <span key={w}>{w}</span>
            ))}
          </div>

          <div className="ms-datepicker__grid" role="group" aria-label="Días del mes">
            {cells.map((cell, idx) =>
              cell.iso === null ? (
                <span key={`empty-${idx}`} className="ms-datepicker__empty" />
              ) : (
                <button
                  key={cell.iso}
                  type="button"
                  data-date={cell.iso}
                  disabled={cell.disabled}
                  aria-pressed={cell.iso === selected}
                  aria-current={cell.iso === today ? 'date' : undefined}
                  className={cx(
                    'ms-datepicker__day',
                    cell.iso === selected && 'ms-datepicker__day--selected',
                    cell.iso === today && 'ms-datepicker__day--today',
                  )}
                  onKeyDown={(e) => handleGridKeyDown(e, cell.iso!)}
                  onClick={() => selectIso(cell.iso!)}
                >
                  {cell.day}
                </button>
              ),
            )}
          </div>

          <div className="ms-datepicker__footer">
            <button
              type="button"
              className="ms-datepicker__action"
              onClick={() => selectIso(today)}
            >
              Hoy
            </button>
            {selected && (
              <button
                type="button"
                className="ms-datepicker__action"
                onClick={() => {
                  setSelected('');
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
