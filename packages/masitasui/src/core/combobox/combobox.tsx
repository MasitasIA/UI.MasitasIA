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
import './combobox.css';

export interface ComboboxOption {
  value: string;
  label: string;
  description?: string;
  disabled?: boolean;
}

export interface ComboboxProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange'> {
  options: readonly ComboboxOption[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  placeholder?: string;
  emptyMessage?: string;
  size?: 'sm' | 'md' | 'lg';
  clearable?: boolean;
  disabled?: boolean;
  invalid?: boolean;
  label?: string;
}

function normalize(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export function Combobox({
  options,
  value,
  defaultValue = '',
  onValueChange,
  placeholder = 'Buscar opción…',
  emptyMessage = 'Sin resultados',
  size = 'md',
  clearable = true,
  disabled = false,
  invalid = false,
  label = 'Seleccionar opción',
  className,
  ...rest
}: ComboboxProps) {
  const [selected, setSelected] = useControllableState<string>({
    value,
    defaultValue,
    onChange: onValueChange,
  });

  const selectedOption = useMemo(
    () => options.find((o) => o.value === selected) ?? null,
    [options, selected],
  );

  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);

  const rootRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const listboxId = useId();

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
        setQuery('');
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [open]);

  const filtered = useMemo(() => {
    const q = normalize(query);
    if (!q) return options;
    return options.filter(
      (opt) =>
        normalize(opt.label).includes(q) ||
        normalize(opt.value).includes(q) ||
        (opt.description ? normalize(opt.description).includes(q) : false),
    );
  }, [options, query]);

  const safeIndex = filtered.length === 0 ? -1 : Math.min(activeIndex, filtered.length - 1);

  const selectOption = (opt: ComboboxOption) => {
    if (opt.disabled) return;
    setSelected(opt.value);
    setQuery('');
    setOpen(false);
  };

  const moveHighlight = (delta: number) => {
    if (filtered.length === 0) return;
    let next = safeIndex;
    for (let i = 0; i < filtered.length; i++) {
      next = (next + delta + filtered.length) % filtered.length;
      if (!filtered[next]?.disabled) {
        setActiveIndex(next);
        return;
      }
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (!open) {
        setOpen(true);
        setActiveIndex(0);
      } else {
        moveHighlight(1);
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (!open) {
        setOpen(true);
        setActiveIndex(Math.max(0, filtered.length - 1));
      } else {
        moveHighlight(-1);
      }
    } else if (e.key === 'Enter' && open) {
      e.preventDefault();
      const target = filtered[safeIndex];
      if (target && !target.disabled) selectOption(target);
    } else if (e.key === 'Escape' && open) {
      e.preventDefault();
      setOpen(false);
      setQuery('');
    }
  };

  const displayValue = open ? query : (selectedOption?.label ?? '');
  const activeOptionId =
    open && safeIndex >= 0 ? `${listboxId}-opt-${safeIndex}` : undefined;

  return (
    <div
      ref={rootRef}
      className={cx(
        'ms-combobox',
        `ms-combobox--${size}`,
        invalid && 'ms-combobox--invalid',
        disabled && 'ms-combobox--disabled',
        className,
      )}
      {...rest}
    >
      <div className="ms-combobox__control">
        <input
          ref={inputRef}
          type="text"
          role="combobox"
          aria-label={label}
          aria-expanded={open}
          aria-controls={listboxId}
          aria-autocomplete="list"
          aria-activedescendant={activeOptionId}
          aria-invalid={invalid || undefined}
          disabled={disabled}
          value={displayValue}
          placeholder={selectedOption ? selectedOption.label : placeholder}
          className="ms-combobox__input"
          onFocus={() => {
            if (!disabled) setOpen(true);
          }}
          onChange={(e) => {
            setQuery(e.target.value);
            setActiveIndex(0);
            if (!open) setOpen(true);
          }}
          onKeyDown={handleKeyDown}
        />

        {clearable && selected && !disabled && (
          <button
            type="button"
            className="ms-combobox__icon-btn"
            aria-label="Limpiar selección"
            onClick={() => {
              setSelected('');
              setQuery('');
              inputRef.current?.focus();
            }}
          >
            <PixelIcon name="close" size={12} />
          </button>
        )}

        <button
          type="button"
          tabIndex={-1}
          disabled={disabled}
          aria-label={open ? 'Cerrar lista' : 'Abrir lista'}
          className="ms-combobox__icon-btn"
          onClick={() => {
            if (disabled) return;
            setOpen((v) => !v);
            inputRef.current?.focus();
          }}
        >
          <PixelIcon name={open ? 'chevron-up' : 'chevron-down'} size={13} />
        </button>
      </div>

      {open && (
        <ul id={listboxId} role="listbox" aria-label={label} className="ms-combobox__listbox">
          {filtered.length === 0 ? (
            <li className="ms-combobox__empty">{emptyMessage}</li>
          ) : (
            filtered.map((opt, idx) => {
              const isSelected = opt.value === selected;
              const isActive = idx === safeIndex;
              return (
                <li
                  key={opt.value}
                  id={`${listboxId}-opt-${idx}`}
                  role="option"
                  aria-selected={isSelected}
                  aria-disabled={opt.disabled || undefined}
                  className={cx(
                    'ms-combobox__option',
                    isActive && 'ms-combobox__option--active',
                    isSelected && 'ms-combobox__option--selected',
                    opt.disabled && 'ms-combobox__option--disabled',
                  )}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    selectOption(opt);
                  }}
                >
                  <div className="ms-combobox__option-text">
                    <span>{opt.label}</span>
                    {opt.description && <small>{opt.description}</small>}
                  </div>
                  {isSelected && <PixelIcon name="check" size={13} />}
                </li>
              );
            })
          )}
        </ul>
      )}
    </div>
  );
}
