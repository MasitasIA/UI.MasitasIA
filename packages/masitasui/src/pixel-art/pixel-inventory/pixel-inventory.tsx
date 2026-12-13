'use client';

import { useState, type HTMLAttributes, type KeyboardEvent, type ReactNode } from 'react';
import { cx } from '../../lib/cx';
import { PixelIcon, type PixelIconName } from '../../pixel-art/pixel-icon/pixel-icon';
import './pixel-inventory.css';

export type InventoryRarity = 'common' | 'rare' | 'epic' | 'legendary';

export interface PixelInventoryItem {
  id: string;
  name: string;
  description?: string;
  quantity?: number;
  rarity?: InventoryRarity;
  icon?: PixelIconName | ReactNode;
  equipped?: boolean;
}

export interface PixelInventoryProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onSelect'> {
  /** Lista de ítems (los slots sobrantes se muestran vacíos). */
  items: readonly (PixelInventoryItem | null)[];
  /** Cantidad total de casillas (por defecto 12). */
  slots?: number;
  /** Columnas de la grilla (por defecto 4). */
  columns?: number;
  /** Título del panel de inventario. */
  title?: string;
  /** Muestra panel de inspección del ítem seleccionado. */
  showInspector?: boolean;
  /** Callback al seleccionar un ítem. */
  onSelectItem?: (item: PixelInventoryItem | null, slotIndex: number) => void;
  /** Callback al usar/activar el ítem seleccionado. */
  onUseItem?: (item: PixelInventoryItem, slotIndex: number) => void;
  useLabel?: string;
}

const RARITY_LABELS: Record<InventoryRarity, string> = {
  common: 'Común',
  rare: 'Raro',
  epic: 'Épico',
  legendary: 'Legendario',
};

export function PixelInventory({
  items,
  slots = 12,
  columns = 4,
  title = 'INVENTARIO',
  showInspector = true,
  onSelectItem,
  onUseItem,
  useLabel = 'Usar ítem',
  className,
  ...rest
}: PixelInventoryProps) {
  const totalSlots = Math.max(slots, items.length);
  const normalized: Array<PixelInventoryItem | null> = Array.from(
    { length: totalSlots },
    (_, i) => items[i] ?? null,
  );

  const firstFilled = normalized.findIndex((i) => i !== null);
  const [selectedSlot, setSelectedSlot] = useState<number>(firstFilled >= 0 ? firstFilled : 0);

  const activeItem = normalized[selectedSlot] ?? null;
  const usedCount = normalized.filter(Boolean).length;

  const selectSlot = (idx: number) => {
    setSelectedSlot(idx);
    onSelectItem?.(normalized[idx] ?? null, idx);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLButtonElement>, idx: number) => {
    const deltaMap: Record<string, number> = {
      ArrowRight: 1,
      ArrowLeft: -1,
      ArrowDown: columns,
      ArrowUp: -columns,
    };
    const delta = deltaMap[e.key];
    if (!delta) return;
    e.preventDefault();
    const next = Math.max(0, Math.min(totalSlots - 1, idx + delta));
    selectSlot(next);
    const parent = e.currentTarget.parentElement;
    parent?.querySelector<HTMLButtonElement>(`[data-slot="${next}"]`)?.focus();
  };

  return (
    <div className={cx('ms-inv', className)} {...rest}>
      <div className="ms-inv__header">
        <span className="ms-inv__title">{title}</span>
        <span className="ms-inv__count">
          {usedCount}/{totalSlots}
        </span>
      </div>

      <div
        className="ms-inv__grid"
        role="group"
        aria-label={title}
        style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
      >
        {normalized.map((item, idx) => {
          const isSelected = idx === selectedSlot;
          const rarity = item?.rarity ?? 'common';
          return (
            <button
              key={item ? `${item.id}-${idx}` : `empty-${idx}`}
              type="button"
              data-slot={idx}
              aria-pressed={isSelected}
              aria-label={
                item
                  ? `${item.name}${item.quantity && item.quantity > 1 ? ` x${item.quantity}` : ''} (${RARITY_LABELS[rarity]})`
                  : `Casilla vacía ${idx + 1}`
              }
              className={cx(
                'ms-inv__slot',
                item ? `ms-inv__slot--${rarity}` : 'ms-inv__slot--empty',
                isSelected && 'ms-inv__slot--selected',
              )}
              onClick={() => selectSlot(idx)}
              onKeyDown={(e) => handleKeyDown(e, idx)}
            >
              {item && (
                <>
                  <span className="ms-inv__icon" aria-hidden="true">
                    {typeof item.icon === 'string' ? (
                      <PixelIcon name={item.icon as PixelIconName} size={20} />
                    ) : (
                      item.icon ?? <PixelIcon name="sparkles" size={20} />
                    )}
                  </span>
                  {item.equipped && <span className="ms-inv__equipped">E</span>}
                  {item.quantity !== undefined && item.quantity > 1 && (
                    <span className="ms-inv__qty">x{item.quantity}</span>
                  )}
                </>
              )}
            </button>
          );
        })}
      </div>

      {showInspector && (
        <div className="ms-inv__inspector">
          {activeItem ? (
            <>
              <div className="ms-inv__insp-top">
                <strong className="ms-inv__insp-name">{activeItem.name}</strong>
                <span className={cx('ms-inv__rarity', `ms-inv__rarity--${activeItem.rarity ?? 'common'}`)}>
                  {RARITY_LABELS[activeItem.rarity ?? 'common']}
                </span>
              </div>
              {activeItem.description && (
                <p className="ms-inv__insp-desc">{activeItem.description}</p>
              )}
              {onUseItem && (
                <div className="ms-inv__insp-actions">
                  <button
                    type="button"
                    className="ms-inv__use-btn"
                    onClick={() => onUseItem(activeItem, selectedSlot)}
                  >
                    {useLabel}
                  </button>
                </div>
              )}
            </>
          ) : (
            <span className="ms-inv__insp-empty">Casilla vacía seleccionada.</span>
          )}
        </div>
      )}
    </div>
  );
}
