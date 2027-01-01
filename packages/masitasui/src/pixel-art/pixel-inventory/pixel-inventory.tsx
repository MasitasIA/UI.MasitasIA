'use client';

import {
  useState,
  type CSSProperties,
  type DragEvent,
  type HTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import { cornerClasses, type CornerStyle, type PixelBorderStyle } from '../../lib/corners';
import { cx } from '../../lib/cx';
import { useControllableState } from '../../lib/use-controllable-state';
import { PixelIcon, type PixelIconName } from '../../pixel-art/pixel-icon/pixel-icon';
import './pixel-inventory.css';

export type InventoryRarity = 'common' | 'rare' | 'epic' | 'legendary' | (string & {});

export interface CustomRarityStyle {
  label: string;
  borderColor: string;
  backgroundColor?: string;
  textColor?: string;
}

export interface InventorySlotSpec {
  /** Etiqueta corta mostrada cuando la casilla está vacía (ej. "ARMA", "POCIÓN"). */
  label?: string;
  /** Categoría de objeto aceptada por esta casilla especializada. */
  acceptCategory?: string;
  /** Bloquea la casilla impidiendo mover objetos desde o hacia ella. */
  locked?: boolean;
}

export interface EquipmentSlotSpec {
  id: string;
  label: string;
  acceptCategory?: string;
}

export interface PixelInventoryItem {
  id: string;
  name: string;
  description?: string;
  category?: string;
  quantity?: number;
  maxStack?: number;
  stackable?: boolean;
  rarity?: InventoryRarity;
  icon?: PixelIconName | ReactNode;
  equipped?: boolean;
  /** Bloquea el objeto para evitar moverlo o eliminarlo. */
  locked?: boolean;
}

export interface PixelInventoryProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onSelect'> {
  /** Lista controlada de ítems por casilla. */
  items?: readonly (PixelInventoryItem | null)[];
  /** Lista inicial en modo no controlado. */
  defaultItems?: readonly (PixelInventoryItem | null)[];
  /** Callback al modificar casillas (mover, apilar, equipar o eliminar). */
  onItemsChange?: (items: Array<PixelInventoryItem | null>) => void;
  /** Cantidad total de casillas (si se indica `rows`, se usa `rows * columns`). */
  slots?: number;
  /** Cantidad de filas opcional para inventarios rectangulares. */
  rows?: number;
  /** Columnas de la grilla (por defecto 4). */
  columns?: number;
  /** Definición opcional de casillas especializadas o bloqueadas por índice. */
  slotSpecs?: Record<number, InventorySlotSpec>;
  /** Ranuras de equipamiento del personaje. */
  equipmentSlots?: readonly EquipmentSlotSpec[];
  equippedItems?: Record<string, PixelInventoryItem | null>;
  defaultEquippedItems?: Record<string, PixelInventoryItem | null>;
  onEquippedChange?: (equipped: Record<string, PixelInventoryItem | null>) => void;
  /** Rarezas personalizadas además de common/rare/epic/legendary. */
  customRarities?: Record<string, CustomRarityStyle>;
  /** Habilita arrastrar y soltar (y mover con teclado) entre casillas. */
  allowDragAndDrop?: boolean;
  /** Habilita botón para descartar/eliminar objetos no bloqueados. */
  allowRemove?: boolean;
  title?: string;
  showInspector?: boolean;
  selectedSlot?: number;
  defaultSelectedSlot?: number;
  onSelectedSlotChange?: (slotIndex: number) => void;
  onSelectItem?: (item: PixelInventoryItem | null, slotIndex: number) => void;
  onMoveItem?: (
    fromSlot: number,
    toSlot: number,
    nextItems: Array<PixelInventoryItem | null>,
  ) => void;
  onUseItem?: (item: PixelInventoryItem, slotIndex: number) => void;
  onEquipItem?: (item: PixelInventoryItem, slotId: string) => void;
  onRemoveItem?: (item: PixelInventoryItem, slotIndex: number) => void;
  useLabel?: string;
  removeLabel?: string;
  corners?: CornerStyle;
  borderStyle?: PixelBorderStyle;
}

const BUILTIN_RARITY_LABELS: Record<string, string> = {
  common: 'Común',
  rare: 'Raro',
  epic: 'Épico',
  legendary: 'Legendario',
};

function canStack(a: PixelInventoryItem, b: PixelInventoryItem): boolean {
  if (a.id !== b.id) return false;
  if (a.stackable === false || b.stackable === false) return false;
  const max = b.maxStack ?? a.maxStack ?? (a.stackable || (a.quantity ?? 1) > 1 || (b.quantity ?? 1) > 1 ? 99 : 1);
  return max > 1 && (b.quantity ?? 1) < max;
}

export function PixelInventory({
  items: controlledItems,
  defaultItems = [],
  onItemsChange,
  slots = 12,
  rows,
  columns = 4,
  slotSpecs,
  equipmentSlots,
  equippedItems: controlledEquipped,
  defaultEquippedItems = {},
  onEquippedChange,
  customRarities,
  allowDragAndDrop = true,
  allowRemove = false,
  title = 'INVENTARIO',
  showInspector = true,
  selectedSlot: controlledSelectedSlot,
  defaultSelectedSlot,
  onSelectedSlotChange,
  onSelectItem,
  onMoveItem,
  onUseItem,
  onEquipItem,
  onRemoveItem,
  useLabel = 'Usar ítem',
  removeLabel = 'Eliminar',
  corners,
  borderStyle,
  className,
  ...rest
}: PixelInventoryProps) {
  const safeCols = Math.max(1, Math.floor(columns));
  const computedSlots = rows && rows > 0 ? Math.floor(rows) * safeCols : slots;

  const [rawItems, setRawItems] = useControllableState<readonly (PixelInventoryItem | null)[]>({
    value: controlledItems,
    defaultValue: defaultItems,
    onChange: (next) => onItemsChange?.([...next]),
  });

  const [equippedMap, setEquippedMap] = useControllableState<Record<string, PixelInventoryItem | null>>({
    value: controlledEquipped,
    defaultValue: defaultEquippedItems,
    onChange: onEquippedChange,
  });

  const totalSlots = Math.max(1, computedSlots, rawItems.length);
  const normalized: Array<PixelInventoryItem | null> = Array.from(
    { length: totalSlots },
    (_, i) => rawItems[i] ?? null,
  );

  const firstFilled = normalized.findIndex((i) => i !== null);
  const [selectedSlot, setSelectedSlot] = useControllableState<number>({
    value: controlledSelectedSlot,
    defaultValue: defaultSelectedSlot ?? (firstFilled >= 0 ? firstFilled : 0),
    onChange: onSelectedSlotChange,
  });

  const [grabbedSlot, setGrabbedSlot] = useState<number | null>(null);
  const [dragOverSlot, setDragOverSlot] = useState<number | null>(null);
  const [statusMessage, setStatusMessage] = useState<string>('');

  const safeSelected = Math.max(0, Math.min(totalSlots - 1, selectedSlot));
  const activeItem = normalized[safeSelected] ?? null;
  const activeSlotSpec = slotSpecs?.[safeSelected];
  const usedCount = normalized.filter(Boolean).length;

  const rarityLabel = (rarity?: InventoryRarity): string => {
    const key = rarity ?? 'common';
    return customRarities?.[key]?.label ?? BUILTIN_RARITY_LABELS[key] ?? key;
  };

  const acceptsItem = (slotIdx: number, item: PixelInventoryItem | null): boolean => {
    const spec = slotSpecs?.[slotIdx];
    if (spec?.locked) return false;
    if (!item) return true;
    if (spec?.acceptCategory && item.category !== spec.acceptCategory) return false;
    return true;
  };

  const moveBetweenSlots = (fromIdx: number, toIdx: number) => {
    if (fromIdx === toIdx) {
      setGrabbedSlot(null);
      return;
    }
    const source = normalized[fromIdx] ?? null;
    const target = normalized[toIdx] ?? null;
    if (!source) return;

    if (source.locked || slotSpecs?.[fromIdx]?.locked) {
      setStatusMessage(`"${source.name}" está bloqueado y no se puede mover.`);
      setGrabbedSlot(null);
      return;
    }
    if (target?.locked || slotSpecs?.[toIdx]?.locked) {
      setStatusMessage('La casilla de destino está bloqueada.');
      setGrabbedSlot(null);
      return;
    }
    if (!acceptsItem(toIdx, source) || !acceptsItem(fromIdx, target)) {
      const req = slotSpecs?.[toIdx]?.acceptCategory ?? slotSpecs?.[fromIdx]?.acceptCategory;
      setStatusMessage(`Esa casilla solo admite objetos de tipo "${req}".`);
      setGrabbedSlot(null);
      return;
    }

    const next = [...normalized];
    if (target && canStack(source, target)) {
      const max = target.maxStack ?? source.maxStack ?? 99;
      const srcQty = source.quantity ?? 1;
      const tgtQty = target.quantity ?? 1;
      const totalQty = srcQty + tgtQty;
      const placed = Math.min(max, totalQty);
      const remainder = totalQty - placed;

      next[toIdx] = { ...target, quantity: placed };
      next[fromIdx] = remainder > 0 ? { ...source, quantity: remainder } : null;
      setStatusMessage(`Apilado ${target.name} (x${placed}).`);
    } else {
      next[toIdx] = source;
      next[fromIdx] = target;
      setStatusMessage(`Movido ${source.name} a casilla ${toIdx + 1}.`);
    }

    setGrabbedSlot(null);
    setRawItems(next);
    setSelectedSlot(toIdx);
    onMoveItem?.(fromIdx, toIdx, next);
  };

  const selectSlot = (idx: number) => {
    if (grabbedSlot !== null && allowDragAndDrop) {
      moveBetweenSlots(grabbedSlot, idx);
      return;
    }
    setSelectedSlot(idx);
    setStatusMessage('');
    onSelectItem?.(normalized[idx] ?? null, idx);
  };

  const handleRemove = (idx: number) => {
    const item = normalized[idx];
    if (!item) return;
    if (item.locked || slotSpecs?.[idx]?.locked) {
      setStatusMessage(`"${item.name}" está bloqueado y no puede eliminarse.`);
      return;
    }
    const next = [...normalized];
    next[idx] = null;
    setRawItems(next);
    setStatusMessage(`Eliminado ${item.name}.`);
    onRemoveItem?.(item, idx);
  };

  const handleEquipToSlot = (equipSpec: EquipmentSlotSpec) => {
    if (!activeItem) return;
    if (activeItem.locked || activeSlotSpec?.locked) {
      setStatusMessage(`"${activeItem.name}" está bloqueado.`);
      return;
    }
    if (equipSpec.acceptCategory && activeItem.category !== equipSpec.acceptCategory) {
      setStatusMessage(`"${equipSpec.label}" requiere categoría "${equipSpec.acceptCategory}".`);
      return;
    }
    const prevEquipped = equippedMap[equipSpec.id] ?? null;
    const nextGrid = [...normalized];
    const srcQty = activeItem.quantity ?? 1;
    if (srcQty > 1) {
      nextGrid[safeSelected] = { ...activeItem, quantity: srcQty - 1 };
      if (prevEquipped) {
        const emptyIdx = nextGrid.findIndex((x, i) => x === null && acceptsItem(i, prevEquipped));
        if (emptyIdx >= 0) nextGrid[emptyIdx] = prevEquipped;
      }
    } else {
      nextGrid[safeSelected] = prevEquipped;
    }
    const equippedItem: PixelInventoryItem = { ...activeItem, quantity: 1, equipped: true };
    const nextEquip = { ...equippedMap, [equipSpec.id]: equippedItem };
    setRawItems(nextGrid);
    setEquippedMap(nextEquip);
    setStatusMessage(`Equipado ${activeItem.name} en ${equipSpec.label}.`);
    onEquipItem?.(equippedItem, equipSpec.id);
  };

  const handleUnequipSlot = (equipSpec: EquipmentSlotSpec) => {
    const current = equippedMap[equipSpec.id];
    if (!current) return;
    const emptyIdx = normalized.findIndex((x, i) => x === null && acceptsItem(i, current));
    if (emptyIdx < 0) {
      setStatusMessage('Inventario lleno: no hay lugar para desequipar.');
      return;
    }
    const nextGrid = [...normalized];
    nextGrid[emptyIdx] = { ...current, equipped: false };
    setRawItems(nextGrid);
    setEquippedMap({ ...equippedMap, [equipSpec.id]: null });
    setStatusMessage(`Desequipado ${current.name}.`);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLButtonElement>, idx: number) => {
    if (allowDragAndDrop && (e.key === 'm' || e.key === 'M')) {
      e.preventDefault();
      if (grabbedSlot === idx) {
        setGrabbedSlot(null);
        setStatusMessage('Movimiento cancelado.');
      } else if (grabbedSlot !== null) {
        moveBetweenSlots(grabbedSlot, idx);
      } else if (normalized[idx]) {
        setGrabbedSlot(idx);
        setStatusMessage(` Moviendo ${normalized[idx]!.name}: elegí destino y pulsá Enter o M.`);
      }
      return;
    }
    if (e.key === 'Escape' && grabbedSlot !== null) {
      e.preventDefault();
      setGrabbedSlot(null);
      setStatusMessage('Movimiento cancelado.');
      return;
    }
    if ((e.key === 'Delete' || e.key === 'Backspace') && allowRemove && normalized[idx]) {
      e.preventDefault();
      handleRemove(idx);
      return;
    }

    const deltaMap: Record<string, number> = {
      ArrowRight: 1,
      ArrowLeft: -1,
      ArrowDown: safeCols,
      ArrowUp: -safeCols,
    };
    const delta = deltaMap[e.key];
    if (!delta) return;
    e.preventDefault();
    const next = Math.max(0, Math.min(totalSlots - 1, idx + delta));
    setSelectedSlot(next);
    onSelectItem?.(normalized[next] ?? null, next);
    const parent = e.currentTarget.parentElement;
    parent?.querySelector<HTMLButtonElement>(`[data-slot="${next}"]`)?.focus();
  };

  const handleDragStart = (e: DragEvent<HTMLButtonElement>, idx: number) => {
    if (!allowDragAndDrop || !normalized[idx]) return;
    if (e.dataTransfer) {
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('text/plain', String(idx));
    }
    setGrabbedSlot(idx);
  };

  const handleDrop = (e: DragEvent<HTMLButtonElement>, toIdx: number) => {
    e.preventDefault();
    setDragOverSlot(null);
    if (!allowDragAndDrop) return;
    const raw = e.dataTransfer ? e.dataTransfer.getData('text/plain') : '';
    const fromIdx = raw !== '' ? Number(raw) : grabbedSlot;
    if (fromIdx !== null && Number.isInteger(fromIdx) && fromIdx >= 0 && fromIdx < totalSlots) {
      moveBetweenSlots(fromIdx, toIdx);
    }
  };

  return (
    <div className={cx('ms-inv', cornerClasses(corners, borderStyle), className)} {...rest}>
      <div className="ms-inv__header">
        <span className="ms-inv__title">{title}</span>
        <span className="ms-inv__count">
          {usedCount}/{totalSlots}
        </span>
      </div>

      {equipmentSlots && equipmentSlots.length > 0 && (
        <div className="ms-inv__equip-bar" role="group" aria-label="Equipamiento del personaje">
          {equipmentSlots.map((eq) => {
            const eqItem = equippedMap[eq.id] ?? null;
            return (
              <button
                key={eq.id}
                type="button"
                className={cx('ms-inv__equip-slot', eqItem && 'ms-inv__equip-slot--filled')}
                aria-label={
                  eqItem
                    ? `${eq.label}: ${eqItem.name} (clic para desequipar)`
                    : `${eq.label}: vacío`
                }
                onClick={() => {
                  if (eqItem) handleUnequipSlot(eq);
                  else if (activeItem) handleEquipToSlot(eq);
                }}
              >
                <span className="ms-inv__equip-label">{eq.label}</span>
                <span className="ms-inv__equip-val">{eqItem ? eqItem.name : '—'}</span>
              </button>
            );
          })}
        </div>
      )}

      <div
        className="ms-inv__grid"
        role="group"
        aria-label={title}
        style={{ gridTemplateColumns: `repeat(${safeCols}, minmax(0, 1fr))` }}
      >
        {normalized.map((item, idx) => {
          const isSelected = idx === safeSelected;
          const isGrabbed = idx === grabbedSlot;
          const isDragOver = idx === dragOverSlot;
          const spec = slotSpecs?.[idx];
          const isLocked = Boolean(spec?.locked || item?.locked);
          const rarity = item?.rarity ?? 'common';
          const customStyle = item ? customRarities?.[rarity] : undefined;
          const isBuiltinRarity =
            rarity === 'common' || rarity === 'rare' || rarity === 'epic' || rarity === 'legendary';

          const inlineRarityStyle: CSSProperties | undefined = customStyle
            ? {
                borderColor: customStyle.borderColor,
                backgroundColor: customStyle.backgroundColor,
                color: customStyle.textColor,
              }
            : undefined;

          return (
            <button
              key={item ? `${item.id}-${idx}` : `empty-${idx}`}
              type="button"
              data-slot={idx}
              draggable={Boolean(allowDragAndDrop && item && !isLocked)}
              aria-pressed={isSelected}
              aria-label={
                item
                  ? `${item.name}${item.quantity && item.quantity > 1 ? ` x${item.quantity}` : ''} (${rarityLabel(rarity)})${isLocked ? ' [Bloqueado]' : ''}`
                  : `Casilla vacía ${idx + 1}${spec?.label ? ` (${spec.label})` : ''}${spec?.locked ? ' [Bloqueada]' : ''}`
              }
              style={inlineRarityStyle}
              className={cx(
                'ms-inv__slot',
                item
                  ? isBuiltinRarity && `ms-inv__slot--${rarity}`
                  : 'ms-inv__slot--empty',
                isSelected && 'ms-inv__slot--selected',
                isGrabbed && 'ms-inv__slot--grabbed',
                isDragOver && 'ms-inv__slot--dragover',
                isLocked && 'ms-inv__slot--locked',
              )}
              onClick={() => selectSlot(idx)}
              onKeyDown={(e) => handleKeyDown(e, idx)}
              onDragStart={(e) => handleDragStart(e, idx)}
              onDragOver={(e) => {
                if (!allowDragAndDrop) return;
                e.preventDefault();
                setDragOverSlot(idx);
              }}
              onDragLeave={() => setDragOverSlot((cur) => (cur === idx ? null : cur))}
              onDrop={(e) => handleDrop(e, idx)}
              onDragEnd={() => {
                setGrabbedSlot(null);
                setDragOverSlot(null);
              }}
            >
              {item ? (
                <>
                  <span className="ms-inv__icon" aria-hidden="true">
                    {typeof item.icon === 'string' ? (
                      <PixelIcon name={item.icon as PixelIconName} size={20} />
                    ) : (
                      (item.icon ?? <PixelIcon name="sparkles" size={20} />)
                    )}
                  </span>
                  {item.equipped && <span className="ms-inv__equipped">E</span>}
                  {isLocked && (
                    <span className="ms-inv__lock" aria-hidden="true">
                      🔒
                    </span>
                  )}
                  {item.quantity !== undefined && item.quantity > 1 && (
                    <span className="ms-inv__qty">
                      x{item.quantity}
                      {item.maxStack ? `/${item.maxStack}` : ''}
                    </span>
                  )}
                </>
              ) : (
                <>
                  {spec?.label && <span className="ms-inv__slot-tag">{spec.label}</span>}
                  {spec?.locked && (
                    <span className="ms-inv__lock" aria-hidden="true">
                      🔒
                    </span>
                  )}
                </>
              )}
            </button>
          );
        })}
      </div>

      {statusMessage && (
        <div role="status" aria-live="polite" className="ms-inv__status">
          {statusMessage}
        </div>
      )}

      {showInspector && (
        <div className="ms-inv__inspector">
          {activeItem ? (
            <>
              <div className="ms-inv__insp-top">
                <strong className="ms-inv__insp-name">{activeItem.name}</strong>
                <span className="ms-inv__rarity">{rarityLabel(activeItem.rarity)}</span>
              </div>
              {activeItem.description && (
                <p className="ms-inv__insp-desc">{activeItem.description}</p>
              )}
              <div className="ms-inv__insp-actions">
                {onUseItem && (
                  <button
                    type="button"
                    className="ms-inv__use-btn"
                    onClick={() => onUseItem(activeItem, safeSelected)}
                  >
                    {useLabel}
                  </button>
                )}
                {allowDragAndDrop && !activeItem.locked && !activeSlotSpec?.locked && (
                  <button
                    type="button"
                    className="ms-inv__sec-btn"
                    onClick={() => {
                      if (grabbedSlot === safeSelected) {
                        setGrabbedSlot(null);
                        setStatusMessage('Movimiento cancelado.');
                      } else {
                        setGrabbedSlot(safeSelected);
                        setStatusMessage(`Elegí otra casilla para mover ${activeItem.name}.`);
                      }
                    }}
                  >
                    {grabbedSlot === safeSelected ? 'Cancelar mover' : 'Mover'}
                  </button>
                )}
                {equipmentSlots &&
                  equipmentSlots
                    .filter((eq) => !eq.acceptCategory || eq.acceptCategory === activeItem.category)
                    .map((eq) => (
                      <button
                        key={eq.id}
                        type="button"
                        className="ms-inv__sec-btn"
                        disabled={Boolean(activeItem.locked || activeSlotSpec?.locked)}
                        onClick={() => handleEquipToSlot(eq)}
                      >
                        Equipar ({eq.label})
                      </button>
                    ))}
                {allowRemove && (
                  <button
                    type="button"
                    className="ms-inv__del-btn"
                    disabled={Boolean(activeItem.locked || activeSlotSpec?.locked)}
                    onClick={() => handleRemove(safeSelected)}
                  >
                    {removeLabel}
                  </button>
                )}
              </div>
            </>
          ) : (
            <span className="ms-inv__insp-empty">
              Casilla vacía seleccionada
              {activeSlotSpec?.acceptCategory
                ? ` (admite: ${activeSlotSpec.acceptCategory})`
                : ''}
              .
            </span>
          )}
        </div>
      )}
    </div>
  );
}
