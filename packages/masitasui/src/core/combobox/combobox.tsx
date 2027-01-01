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
import './combobox.css';

export interface ComboboxOption {
  value: string;
  label: string;
  description?: string;
  disabled?: boolean;
}

interface InternalEntry extends ComboboxOption {
  __isCreate?: boolean;
}

export interface ComboboxProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange'> {
  options: readonly ComboboxOption[];
  /** Valor seleccionado en modo simple (controlado). */
  value?: string;
  /** Valor inicial en modo simple (no controlado). */
  defaultValue?: string;
  /** Callback al seleccionar un valor en modo simple. */
  onValueChange?: (value: string) => void;
  /** Habilita selección múltiple con etiquetas removibles. */
  multiple?: boolean;
  /** Lista de valores seleccionados en modo múltiple (controlado). */
  values?: string[];
  /** Lista inicial de valores seleccionados en modo múltiple (no controlado). */
  defaultValues?: string[];
  /** Callback al cambiar la selección en modo múltiple. */
  onValuesChange?: (values: string[]) => void;
  /** Permite crear una opción personalizada a partir del texto escrito. */
  creatable?: boolean;
  /** Callback invocado cuando el usuario confirma crear una opción inexistente. */
  onCreateOption?: (inputValue: string) => void;
  /** Formatea la etiqueta de la fila de creación. */
  formatCreateLabel?: (query: string) => string;
  /** Callback al cambiar el texto de búsqueda (útil para búsqueda asíncrona remota). */
  onSearchChange?: (query: string) => void;
  /** Activa el estado visual y accesible de carga asíncrona. */
  loading?: boolean;
  /** Mensaje mostrado mientras `loading` está activo. */
  loadingMessage?: string;
  /** Permite desactivar el filtrado local cuando los resultados vienen filtrados por API. */
  filterOptions?: boolean;
  placeholder?: string;
  emptyMessage?: string;
  size?: 'sm' | 'md' | 'lg';
  clearable?: boolean;
  disabled?: boolean;
  invalid?: boolean;
  corners?: CornerStyle;
  borderStyle?: PixelBorderStyle;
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
  multiple = false,
  values,
  defaultValues = [],
  onValuesChange,
  creatable = false,
  onCreateOption,
  formatCreateLabel = (q) => `Crear "${q}"`,
  onSearchChange,
  loading = false,
  loadingMessage = 'Buscando opciones…',
  filterOptions = true,
  placeholder = 'Buscar opción…',
  emptyMessage = 'Sin resultados',
  size = 'md',
  clearable = true,
  disabled = false,
  invalid = false,
  corners,
  borderStyle,
  label = 'Seleccionar opción',
  className,
  ...rest
}: ComboboxProps) {
  const [selected, setSelected] = useControllableState<string>({
    value,
    defaultValue,
    onChange: onValueChange,
  });

  const [selectedMulti, setSelectedMulti] = useControllableState<string[]>({
    value: values,
    defaultValue: defaultValues,
    onChange: onValuesChange,
  });

  const [createdOptions, setCreatedOptions] = useState<ComboboxOption[]>([]);

  const allOptions = useMemo(() => {
    if (createdOptions.length === 0) return options;
    const existing = new Set(options.map((o) => o.value));
    const extras = createdOptions.filter((o) => !existing.has(o.value));
    return [...options, ...extras];
  }, [createdOptions, options]);

  const selectedOption = useMemo(
    () => allOptions.find((o) => o.value === selected) ?? null,
    [allOptions, selected],
  );

  const selectedMultiOptions = useMemo(
    () =>
      selectedMulti.map(
        (val) => allOptions.find((o) => o.value === val) ?? { value: val, label: val },
      ),
    [allOptions, selectedMulti],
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

  const entries: readonly InternalEntry[] = useMemo(() => {
    const trimmed = query.trim();
    const q = normalize(trimmed);
    const base =
      !filterOptions || !q
        ? allOptions
        : allOptions.filter(
            (opt) =>
              normalize(opt.label).includes(q) ||
              normalize(opt.value).includes(q) ||
              (opt.description ? normalize(opt.description).includes(q) : false),
          );

    if (!creatable || !trimmed) return base;
    const exactMatch = allOptions.some(
      (opt) => normalize(opt.label) === q || normalize(opt.value) === q,
    );
    if (exactMatch) return base;

    const createEntry: InternalEntry = {
      value: trimmed,
      label: formatCreateLabel(trimmed),
      __isCreate: true,
    };
    return [...base, createEntry];
  }, [allOptions, creatable, filterOptions, formatCreateLabel, query]);

  const safeIndex = entries.length === 0 ? -1 : Math.min(activeIndex, entries.length - 1);

  const selectEntry = (entry: InternalEntry) => {
    if (entry.disabled) return;

    if (entry.__isCreate) {
      const rawValue = entry.value;
      setCreatedOptions((prev) =>
        prev.some((o) => o.value === rawValue)
          ? prev
          : [...prev, { value: rawValue, label: rawValue }],
      );
      onCreateOption?.(rawValue);
      if (multiple) {
        if (!selectedMulti.includes(rawValue)) {
          setSelectedMulti([...selectedMulti, rawValue]);
        }
        setQuery('');
        onSearchChange?.('');
        inputRef.current?.focus();
      } else {
        setSelected(rawValue);
        setQuery('');
        onSearchChange?.('');
        setOpen(false);
      }
      return;
    }

    if (multiple) {
      const exists = selectedMulti.includes(entry.value);
      const next = exists
        ? selectedMulti.filter((v) => v !== entry.value)
        : [...selectedMulti, entry.value];
      setSelectedMulti(next);
      setQuery('');
      onSearchChange?.('');
      inputRef.current?.focus();
    } else {
      setSelected(entry.value);
      setQuery('');
      onSearchChange?.('');
      setOpen(false);
    }
  };

  const removeMultiValue = (val: string) => {
    if (disabled) return;
    setSelectedMulti(selectedMulti.filter((v) => v !== val));
    inputRef.current?.focus();
  };

  const findEnabledIndex = (start: number, step: 1 | -1): number => {
    if (entries.length === 0) return -1;
    let idx = start;
    for (let i = 0; i < entries.length; i++) {
      if (!entries[idx]?.disabled) return idx;
      idx = (idx + step + entries.length) % entries.length;
    }
    return -1;
  };

  const moveHighlight = (delta: 1 | -1) => {
    if (entries.length === 0) return;
    const start =
      safeIndex < 0
        ? delta > 0
          ? 0
          : entries.length - 1
        : (safeIndex + delta + entries.length) % entries.length;
    const next = findEnabledIndex(start, delta);
    if (next >= 0) setActiveIndex(next);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (!open) {
        setOpen(true);
        const first = findEnabledIndex(0, 1);
        setActiveIndex(first >= 0 ? first : 0);
      } else {
        moveHighlight(1);
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (!open) {
        setOpen(true);
        const last = findEnabledIndex(Math.max(0, entries.length - 1), -1);
        setActiveIndex(last >= 0 ? last : 0);
      } else {
        moveHighlight(-1);
      }
    } else if (e.key === 'Home' && open) {
      e.preventDefault();
      const first = findEnabledIndex(0, 1);
      if (first >= 0) setActiveIndex(first);
    } else if (e.key === 'End' && open) {
      e.preventDefault();
      const last = findEnabledIndex(Math.max(0, entries.length - 1), -1);
      if (last >= 0) setActiveIndex(last);
    } else if (e.key === 'Enter' && open) {
      e.preventDefault();
      const target = entries[safeIndex];
      if (target && !target.disabled) selectEntry(target);
    } else if (e.key === 'Escape' && open) {
      e.preventDefault();
      setOpen(false);
      setQuery('');
    } else if (
      e.key === 'Backspace' &&
      multiple &&
      query.length === 0 &&
      selectedMulti.length > 0
    ) {
      e.preventDefault();
      setSelectedMulti(selectedMulti.slice(0, -1));
    }
  };

  const displayValue = multiple ? query : open ? query : (selectedOption?.label ?? '');
  const hasSelection = multiple ? selectedMulti.length > 0 : Boolean(selected);
  const activeOptionId =
    open && safeIndex >= 0 ? `${listboxId}-opt-${safeIndex}` : undefined;

  return (
    <div
      ref={rootRef}
      className={cx(
        'ms-combobox',
        `ms-combobox--${size}`,
        multiple && 'ms-combobox--multiple',
        invalid && 'ms-combobox--invalid',
        disabled && 'ms-combobox--disabled',
        cornerClasses(corners, borderStyle),
        className,
      )}
      {...rest}
    >
      <div className="ms-combobox__control">
        <div className="ms-combobox__field">
          {multiple &&
            selectedMultiOptions.map((opt) => (
              <span key={opt.value} className="ms-combobox__chip">
                <span className="ms-combobox__chip-label">{opt.label}</span>
                {!disabled && (
                  <button
                    type="button"
                    className="ms-combobox__chip-remove"
                    aria-label={`Quitar ${opt.label}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      removeMultiValue(opt.value);
                    }}
                  >
                    <PixelIcon name="close" size={10} />
                  </button>
                )}
              </span>
            ))}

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
            aria-busy={loading || undefined}
            disabled={disabled}
            value={displayValue}
            placeholder={
              multiple
                ? selectedMulti.length === 0
                  ? placeholder
                  : ''
                : selectedOption
                  ? selectedOption.label
                  : placeholder
            }
            className="ms-combobox__input"
            onFocus={() => {
              if (!disabled) setOpen(true);
            }}
            onChange={(e) => {
              const nextQuery = e.target.value;
              setQuery(nextQuery);
              onSearchChange?.(nextQuery);
              setActiveIndex(0);
              if (!open) setOpen(true);
            }}
            onKeyDown={handleKeyDown}
          />
        </div>

        {loading && (
          <span className="ms-combobox__spinner" role="status" aria-label={loadingMessage} />
        )}

        {clearable && hasSelection && !disabled && (
          <button
            type="button"
            className="ms-combobox__icon-btn"
            aria-label="Limpiar selección"
            onClick={() => {
              if (multiple) {
                setSelectedMulti([]);
              } else {
                setSelected('');
              }
              setQuery('');
              onSearchChange?.('');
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
        <ul
          id={listboxId}
          role="listbox"
          aria-label={label}
          aria-multiselectable={multiple || undefined}
          className="ms-combobox__listbox"
        >
          {loading ? (
            <li className="ms-combobox__status" role="status">
              {loadingMessage}
            </li>
          ) : entries.length === 0 ? (
            <li className="ms-combobox__empty">{emptyMessage}</li>
          ) : (
            entries.map((opt, idx) => {
              const isSelected = !opt.__isCreate &&
                (multiple ? selectedMulti.includes(opt.value) : opt.value === selected);
              const isActive = idx === safeIndex;
              return (
                <li
                  key={opt.__isCreate ? `__create__:${opt.value}` : opt.value}
                  id={`${listboxId}-opt-${idx}`}
                  role="option"
                  aria-selected={isSelected}
                  aria-disabled={opt.disabled || undefined}
                  className={cx(
                    'ms-combobox__option',
                    isActive && 'ms-combobox__option--active',
                    isSelected && 'ms-combobox__option--selected',
                    opt.__isCreate && 'ms-combobox__option--create',
                    opt.disabled && 'ms-combobox__option--disabled',
                  )}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    selectEntry(opt);
                  }}
                >
                  <div className="ms-combobox__option-text">
                    <span>{opt.label}</span>
                    {opt.description && <small>{opt.description}</small>}
                  </div>
                  {opt.__isCreate ? (
                    <PixelIcon name="plus" size={12} />
                  ) : (
                    isSelected && <PixelIcon name="check" size={13} />
                  )}
                </li>
              );
            })
          )}
        </ul>
      )}
    </div>
  );
}
