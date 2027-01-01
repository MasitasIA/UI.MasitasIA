'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { cx } from '../../lib/cx';
import { useControllableState } from '../../lib/use-controllable-state';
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

interface CommandRegistryActionsContextValue {
  registerCommands: (sourceId: string, commands: readonly CommandPaletteItem[]) => () => void;
}

const CommandRegistryItemsContext = createContext<readonly CommandPaletteItem[]>([]);
const CommandRegistryActionsContext = createContext<CommandRegistryActionsContextValue | null>(
  null,
);

/**
 * Proveedor opcional para permitir que vistas o sub-árboles registren comandos
 * dinámicamente mientras están montados.
 */
export function CommandPaletteProvider({ children }: { children: ReactNode }) {
  const [sources, setSources] = useState<Record<string, readonly CommandPaletteItem[]>>({});

  const registerCommands = useCallback(
    (sourceId: string, commands: readonly CommandPaletteItem[]) => {
      setSources((prev) => {
        if (prev[sourceId] === commands) return prev;
        return { ...prev, [sourceId]: commands };
      });
      return () => {
        setSources((prev) => {
          if (!(sourceId in prev)) return prev;
          const next = { ...prev };
          delete next[sourceId];
          return next;
        });
      };
    },
    [],
  );

  const registeredItems = useMemo(() => {
    const map = new Map<string, CommandPaletteItem>();
    for (const list of Object.values(sources)) {
      for (const item of list) {
        map.set(item.id, item);
      }
    }
    return Array.from(map.values());
  }, [sources]);

  const actionsValue = useMemo(() => ({ registerCommands }), [registerCommands]);

  return (
    <CommandRegistryActionsContext.Provider value={actionsValue}>
      <CommandRegistryItemsContext.Provider value={registeredItems}>
        {children}
      </CommandRegistryItemsContext.Provider>
    </CommandRegistryActionsContext.Provider>
  );
}

/**
 * Hook para registrar comandos dinámicos desde cualquier componente hijo de
 * `<CommandPaletteProvider>`. Al desmontar el componente, los comandos se retiran.
 */
export function useRegisterCommands(commands: readonly CommandPaletteItem[]): void {
  const actionsCtx = useContext(CommandRegistryActionsContext);
  const sourceId = useId();
  const registerFn = actionsCtx?.registerCommands;

  useEffect(() => {
    if (!registerFn) return;
    return registerFn(sourceId, commands);
  }, [commands, registerFn, sourceId]);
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
  /** Muestra una sección superior con los últimos comandos ejecutados. */
  enableRecent?: boolean;
  /** Lista controlada de IDs recientes. */
  recentIds?: string[];
  /** Lista inicial de IDs recientes en modo no controlado. */
  defaultRecentIds?: string[];
  /** Callback al actualizarse el historial reciente. */
  onRecentChange?: (ids: string[]) => void;
  /** Clave opcional en `localStorage` para persistir comandos recientes. */
  recentStorageKey?: string | null;
  /** Cantidad máxima de comandos guardados en el historial reciente. */
  maxRecent?: number;
  /** Etiqueta del grupo de comandos recientes. */
  recentGroupLabel?: string;
  /** Orden explícito de grupos (los grupos no listados aparecen a continuación). */
  groupOrder?: readonly string[];
  /** Renderizador personalizado para encabezados de grupo. */
  renderGroupHeader?: (group: string) => ReactNode;
}

function normalize(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

function splitShortcutKeys(shortcut: string): string[] {
  return shortcut
    .split(/\+| /)
    .map((part) => part.trim())
    .filter(Boolean);
}

function matchesKeyboardShortcut(
  e: { key: string; ctrlKey: boolean; metaKey: boolean; altKey: boolean; shiftKey: boolean },
  shortcut?: string,
): boolean {
  if (!shortcut) return false;
  const parts = shortcut
    .toLowerCase()
    .split('+')
    .map((p) => p.trim())
    .filter(Boolean);
  if (parts.length < 2) return false;

  const needCtrlOrMeta = parts.includes('ctrl') || parts.includes('cmd') || parts.includes('mod');
  const needAlt = parts.includes('alt');
  const needShift = parts.includes('shift');
  const mainKey = parts[parts.length - 1];
  if (!mainKey || ['ctrl', 'cmd', 'mod', 'alt', 'shift'].includes(mainKey)) return false;

  if (needCtrlOrMeta !== (e.ctrlKey || e.metaKey)) return false;
  if (needAlt !== e.altKey) return false;
  if (needShift !== e.shiftKey) return false;
  return e.key.toLowerCase() === mainKey;
}

function readStoredRecent(storageKey: string | null | undefined, fallback: string[]): string[] {
  if (!storageKey || typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) return fallback;
    const parsed: unknown = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed.filter((x): x is string => typeof x === 'string');
    }
  } catch {
    // sin acción
  }
  return fallback;
}

interface DisplayEntry {
  key: string;
  displayGroup?: string;
  item: CommandPaletteItem;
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
  enableRecent = false,
  recentIds: controlledRecentIds,
  defaultRecentIds = [],
  onRecentChange,
  recentStorageKey = null,
  maxRecent = 4,
  recentGroupLabel = 'Recientes',
  groupOrder,
  renderGroupHeader,
}: CommandPaletteProps) {
  const dynamicItems = useContext(CommandRegistryItemsContext);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const listId = useId();

  const [recentIds, setRecentIds] = useControllableState<string[]>({
    value: controlledRecentIds,
    defaultValue: readStoredRecent(recentStorageKey, defaultRecentIds),
    onChange: onRecentChange,
  });

  useEffect(() => {
    if (!open) return;
    const id = window.setTimeout(() => inputRef.current?.focus(), 20);
    return () => window.clearTimeout(id);
  }, [open]);

  const mergedItems = useMemo(() => {
    if (dynamicItems.length === 0) return items;
    const map = new Map<string, CommandPaletteItem>();
    for (const item of items) map.set(item.id, item);
    for (const item of dynamicItems) map.set(item.id, item);
    return Array.from(map.values());
  }, [dynamicItems, items]);

  const sortedItems = useMemo(() => {
    if (!groupOrder || groupOrder.length === 0) return mergedItems;
    const rank = new Map<string, number>();
    groupOrder.forEach((g, idx) => rank.set(g, idx));
    const copy = [...mergedItems];
    copy.sort((a, b) => {
      const ra = a.group !== undefined ? (rank.get(a.group) ?? 9999) : 10000;
      const rb = b.group !== undefined ? (rank.get(b.group) ?? 9999) : 10000;
      return ra - rb;
    });
    return copy;
  }, [groupOrder, mergedItems]);

  const entries: readonly DisplayEntry[] = useMemo(() => {
    const q = normalize(query);
    if (!q) {
      const list: DisplayEntry[] = [];
      const recentSet = new Set<string>();
      if (enableRecent && recentIds.length > 0) {
        for (const id of recentIds.slice(0, maxRecent)) {
          const found = sortedItems.find((i) => i.id === id);
          if (found) {
            recentSet.add(found.id);
            list.push({
              key: `recent:${found.id}`,
              displayGroup: recentGroupLabel,
              item: found,
            });
          }
        }
      }
      for (const item of sortedItems) {
        if (recentSet.has(item.id)) continue;
        list.push({
          key: item.id,
          displayGroup: item.group,
          item,
        });
      }
      return list.slice(0, maxResults);
    }

    const matches = sortedItems.filter(
      (item) =>
        normalize(item.title).includes(q) ||
        (item.subtitle ? normalize(item.subtitle).includes(q) : false) ||
        (item.group ? normalize(item.group).includes(q) : false) ||
        (item.shortcut ? normalize(item.shortcut).includes(q) : false) ||
        (item.keywords ? item.keywords.some((k) => normalize(k).includes(q)) : false),
    );
    return matches.slice(0, maxResults).map((item) => ({
      key: item.id,
      displayGroup: item.group,
      item,
    }));
  }, [enableRecent, maxRecent, maxResults, query, recentGroupLabel, recentIds, sortedItems]);

  const safeIndex = entries.length === 0 ? -1 : Math.min(activeIndex, entries.length - 1);

  const recordRecent = (itemId: string) => {
    if (!enableRecent) return;
    const next = [itemId, ...recentIds.filter((id) => id !== itemId)].slice(
      0,
      Math.max(1, maxRecent),
    );
    setRecentIds(next);
    if (recentStorageKey && typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(recentStorageKey, JSON.stringify(next));
      } catch {
        // sin acción
      }
    }
  };

  const handleClose = () => {
    setQuery('');
    setActiveIndex(0);
    onClose();
  };

  const runItem = (item: CommandPaletteItem) => {
    if (item.disabled) return;
    recordRecent(item.id);
    handleClose();
    item.onSelect();
  };

  const findEnabledIndex = (start: number, step: 1 | -1): number => {
    if (entries.length === 0) return -1;
    let idx = start;
    for (let i = 0; i < entries.length; i++) {
      if (!entries[idx]?.item.disabled) return idx;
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
              } else if (e.key === 'Home') {
                e.preventDefault();
                const first = findEnabledIndex(0, 1);
                if (first >= 0) setActiveIndex(first);
              } else if (e.key === 'End') {
                e.preventDefault();
                const last = findEnabledIndex(Math.max(0, entries.length - 1), -1);
                if (last >= 0) setActiveIndex(last);
              } else if (e.key === 'Enter' && safeIndex >= 0) {
                e.preventDefault();
                const target = entries[safeIndex]?.item;
                if (target) runItem(target);
              } else {
                const matched = mergedItems.find(
                  (cmd) => !cmd.disabled && matchesKeyboardShortcut(e, cmd.shortcut),
                );
                if (matched) {
                  e.preventDefault();
                  runItem(matched);
                }
              }
            }}
          />
          {query && (
            <button
              type="button"
              className="ms-cmd__clear"
              aria-label="Limpiar búsqueda"
              onClick={() => {
                setQuery('');
                setActiveIndex(0);
                inputRef.current?.focus();
              }}
            >
              <PixelIcon name="close" size={12} />
            </button>
          )}
        </div>

        <div id={listId} role="listbox" aria-label="Comandos disponibles" className="ms-cmd__list">
          {entries.length === 0 ? (
            <div className="ms-cmd__empty">{emptyMessage}</div>
          ) : (
            entries.map((entry, idx) => {
              const { item, displayGroup } = entry;
              const prevGroup = idx > 0 ? entries[idx - 1]?.displayGroup : undefined;
              const showGroup = Boolean(displayGroup && displayGroup !== prevGroup);
              const isActive = idx === safeIndex;

              return (
                <div key={entry.key} className="ms-cmd__entry">
                  {showGroup && displayGroup && (
                    <div className="ms-cmd__group">
                      {renderGroupHeader ? renderGroupHeader(displayGroup) : displayGroup}
                    </div>
                  )}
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
                      {item.shortcut && (
                        <span className="ms-cmd__shortcut" aria-label={`Atajo ${item.shortcut}`}>
                          {splitShortcutKeys(item.shortcut).map((keyPart, kIdx) => (
                            <kbd key={`${keyPart}-${kIdx}`} className="ms-cmd__kbd">
                              {keyPart}
                            </kbd>
                          ))}
                        </span>
                      )}
                    </span>
                  </button>
                </div>
              );
            })
          )}
        </div>

        {showHints && (
          <div className="ms-cmd__hints" aria-hidden="true">
            <span>↑↓ / Home / End navegar</span>
            <span>Enter ejecutar</span>
            <span>Esc cerrar</span>
          </div>
        )}
      </div>
    </Modal>
  );
}
