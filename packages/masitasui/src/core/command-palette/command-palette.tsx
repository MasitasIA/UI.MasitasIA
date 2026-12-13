'use client';

import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from 'react';
import { cx } from '../../lib/cx';
import { PixelIcon } from '../../pixel-art/pixel-icon/pixel-icon';
import { Modal } from '../modal/modal';
import './command-palette.css';

export interface CommandPaletteItem {
  id: string;
  title: string;
  subtitle?: string;
  group?: string;
  badge?: ReactNode;
  shortcut?: string;
  keywords?: string[];
  disabled?: boolean;
  onSelect: () => void;
}

export interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  items: readonly CommandPaletteItem[];
  title?: ReactNode;
  placeholder?: string;
  emptyMessage?: string;
  maxResults?: number;
  showHints?: boolean;
}

function normalize(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export function CommandPalette({
  open,
  onClose,
  items,
  title = 'Paleta de comandos (Ctrl+K)',
  placeholder = 'Escribí un comando o buscá…',
  emptyMessage = 'No encontramos coincidencias.',
  maxResults = 16,
  showHints = true,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const listId = useId();

  useEffect(() => {
    if (!open) return;
    const id = window.setTimeout(() => inputRef.current?.focus(), 20);
    return () => window.clearTimeout(id);
  }, [open]);

  const filtered = useMemo(() => {
    const q = normalize(query);
    const matches = items.filter((item) => {
      if (!q) return true;
      return (
        normalize(item.title).includes(q) ||
        (item.subtitle ? normalize(item.subtitle).includes(q) : false) ||
        (item.group ? normalize(item.group).includes(q) : false) ||
        (item.keywords ? item.keywords.some((k) => normalize(k).includes(q)) : false)
      );
    });
    return matches.slice(0, maxResults);
  }, [items, maxResults, query]);

  const safeIndex = filtered.length === 0 ? -1 : Math.min(activeIndex, filtered.length - 1);

  const handleClose = () => {
    setQuery('');
    setActiveIndex(0);
    onClose();
  };

  const runItem = (item: CommandPaletteItem) => {
    if (item.disabled) return;
    handleClose();
    item.onSelect();
  };

  const moveHighlight = (delta: number) => {
    if (filtered.length === 0) return;
    let next = safeIndex < 0 ? 0 : safeIndex;
    for (let i = 0; i < filtered.length; i++) {
      next = (next + delta + filtered.length) % filtered.length;
      if (!filtered[next]?.disabled) {
        setActiveIndex(next);
        return;
      }
    }
  };

  return (
    <Modal open={open} onClose={handleClose} title={title} size="md">
      <div className="ms-cmd">
        <div className="ms-cmd__search">
          <PixelIcon name="search" size={14} />
          <input
            ref={inputRef}
            type="text"
            role="combobox"
            aria-expanded={true}
            aria-controls={listId}
            aria-autocomplete="list"
            aria-activedescendant={safeIndex >= 0 ? `${listId}-item-${safeIndex}` : undefined}
            aria-label={placeholder}
            placeholder={placeholder}
            value={query}
            className="ms-cmd__input"
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') {
                e.preventDefault();
                moveHighlight(1);
              } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                moveHighlight(-1);
              } else if (e.key === 'Enter' && safeIndex >= 0) {
                e.preventDefault();
                const target = filtered[safeIndex];
                if (target) runItem(target);
              }
            }}
          />
        </div>

        <div id={listId} role="listbox" aria-label="Comandos disponibles" className="ms-cmd__list">
          {filtered.length === 0 ? (
            <div className="ms-cmd__empty">{emptyMessage}</div>
          ) : (
            filtered.map((item, idx) => {
              const prevGroup = idx > 0 ? filtered[idx - 1]?.group : undefined;
              const showGroup = Boolean(item.group && item.group !== prevGroup);
              const isActive = idx === safeIndex;

              return (
                <div key={item.id} className="ms-cmd__entry">
                  {showGroup && <div className="ms-cmd__group">{item.group}</div>}
                  <button
                    id={`${listId}-item-${idx}`}
                    type="button"
                    role="option"
                    aria-selected={isActive}
                    disabled={item.disabled}
                    className={cx(
                      'ms-cmd__item',
                      isActive && 'ms-cmd__item--active',
                      item.disabled && 'ms-cmd__item--disabled',
                    )}
                    onMouseEnter={() => {
                      if (!item.disabled) setActiveIndex(idx);
                    }}
                    onClick={() => runItem(item)}
                  >
                    <span className="ms-cmd__text">
                      <strong>{item.title}</strong>
                      {item.subtitle && <small>{item.subtitle}</small>}
                    </span>
                    <span className="ms-cmd__meta">
                      {item.badge}
                      {item.shortcut && <kbd className="ms-cmd__kbd">{item.shortcut}</kbd>}
                    </span>
                  </button>
                </div>
              );
            })
          )}
        </div>

        {showHints && (
          <div className="ms-cmd__hints" aria-hidden="true">
            <span>↑↓ navegar</span>
            <span>Enter ejecutar</span>
            <span>Esc cerrar</span>
          </div>
        )}
      </div>
    </Modal>
  );
}
