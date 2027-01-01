'use client';

import { useMemo, useState, type DragEvent, type HTMLAttributes, type ReactNode } from 'react';
import { cornerClasses, type CornerStyle, type PixelBorderStyle } from '../../lib/corners';
import { cx } from '../../lib/cx';
import { useControllableState } from '../../lib/use-controllable-state';
import { PixelIcon, type PixelIconName } from '../pixel-icon/pixel-icon';
import './pixel-crafting-grid.css';

export interface CraftingIngredient {
  id: string;
  name: string;
  icon?: PixelIconName | ReactNode;
  color?: string;
}

export interface CraftingOutput {
  id: string;
  name: string;
  icon?: PixelIconName | ReactNode;
  quantity?: number;
  description?: string;
  rarity?: 'common' | 'rare' | 'epic' | 'legendary';
}

export interface CraftingRecipe {
  id: string;
  /**
   * Patrón posicional de longitud `gridSize * gridSize` (usa `null` para casilla vacía).
   * Si se omite y se provee `ingredients`, la receta coincide en cualquier orden (`shapeless`).
   */
  pattern?: ReadonlyArray<string | null>;
  /** Lista de IDs de ingredientes requeridos sin importar su posición en la grilla (`shapeless`). */
  ingredients?: readonly string[];
  output: CraftingOutput;
}

export interface PixelCraftingGridProps extends HTMLAttributes<HTMLDivElement> {
  /** Dimensión del tablero cuadrado (`2` = 2×2, `3` = 3×3). */
  gridSize?: 2 | 3;
  /** Catálogo de ingredientes mostrados en la paleta seleccionable/arrastrable. */
  ingredients: readonly CraftingIngredient[];
  /** Recetas válidas (`pattern` posicional o `ingredients` sin orden). */
  recipes: readonly CraftingRecipe[];
  /** Casillas actuales de la grilla (modo controlado, longitud `gridSize * gridSize`). */
  slots?: ReadonlyArray<string | null>;
  /** Casillas iniciales en modo no controlado. */
  defaultSlots?: ReadonlyArray<string | null>;
  onSlotsChange?: (nextSlots: Array<string | null>) => void;
  /** Se ejecuta al pulsar el botón de craftear con una receta válida. */
  onCraft?: (recipe: CraftingRecipe, output: CraftingOutput) => void;
  /** Limpia automáticamente la grilla tras craftear (por defecto `true`). */
  consumeOnCraft?: boolean;
  title?: string;
  craftLabel?: string;
  showPalette?: boolean;
  corners?: CornerStyle;
  borderStyle?: PixelBorderStyle;
}

function matchRecipe(
  slots: ReadonlyArray<string | null>,
  recipes: readonly CraftingRecipe[],
): CraftingRecipe | null {
  const placed = slots.filter((id): id is string => id !== null);
  if (placed.length === 0) return null;

  for (const recipe of recipes) {
    if (recipe.pattern && recipe.pattern.length === slots.length) {
      const exact = recipe.pattern.every((req, idx) => (req ?? null) === (slots[idx] ?? null));
      if (exact) return recipe;
    }
  }

  const placedSorted = [...placed].sort();
  for (const recipe of recipes) {
    if (!recipe.pattern && recipe.ingredients && recipe.ingredients.length === placed.length) {
      const reqSorted = [...recipe.ingredients].sort();
      const same = reqSorted.every((id, idx) => id === placedSorted[idx]);
      if (same) return recipe;
    }
  }

  return null;
}

export function PixelCraftingGrid({
  gridSize = 3,
  ingredients,
  recipes,
  slots: controlledSlots,
  defaultSlots,
  onSlotsChange,
  onCraft,
  consumeOnCraft = true,
  title = 'MESA DE CRAFTEO',
  craftLabel = 'Craftear',
  showPalette = true,
  corners,
  borderStyle,
  className,
  ...rest
}: PixelCraftingGridProps) {
  const totalSlots = gridSize * gridSize;

  const initialSlots = useMemo(
    () =>
      Array.from({ length: totalSlots }, (_, idx) => defaultSlots?.[idx] ?? null),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [totalSlots],
  );

  const [rawSlots, setRawSlots] = useControllableState<Array<string | null>>({
    value: controlledSlots ? [...controlledSlots] : undefined,
    defaultValue: initialSlots,
    onChange: onSlotsChange,
  });

  const normalizedSlots = useMemo(
    () => Array.from({ length: totalSlots }, (_, i) => rawSlots[i] ?? null),
    [rawSlots, totalSlots],
  );

  const [brushId, setBrushId] = useState<string | null>(ingredients[0]?.id ?? null);
  const [dragOverIdx, setDragOverIdx] = useState<number | null>(null);
  const [statusMessage, setStatusMessage] = useState('');

  const ingredientById = useMemo(() => {
    const map = new Map<string, CraftingIngredient>();
    for (const ing of ingredients) map.set(ing.id, ing);
    return map;
  }, [ingredients]);

  const matchedRecipe = useMemo(
    () => matchRecipe(normalizedSlots, recipes),
    [normalizedSlots, recipes],
  );

  const setSlotAt = (idx: number, ingredientId: string | null) => {
    const next = [...normalizedSlots];
    next[idx] = ingredientId;
    setRawSlots(next);
  };

  const clearAll = () => {
    setRawSlots(new Array<string | null>(totalSlots).fill(null));
    setStatusMessage('Mesa de crafteo despejada.');
  };

  const handleCraft = () => {
    if (!matchedRecipe) return;
    onCraft?.(matchedRecipe, matchedRecipe.output);
    setStatusMessage(
      `Crafteado: ${matchedRecipe.output.name}${matchedRecipe.output.quantity && matchedRecipe.output.quantity > 1 ? ` x${matchedRecipe.output.quantity}` : ''}.`,
    );
    if (consumeOnCraft) {
      setRawSlots(new Array<string | null>(totalSlots).fill(null));
    }
  };

  const handleDropOnSlot = (e: DragEvent<HTMLButtonElement>, targetIdx: number) => {
    e.preventDefault();
    setDragOverIdx(null);
    const payload = e.dataTransfer ? e.dataTransfer.getData('text/plain') : '';
    if (payload.startsWith('ing:')) {
      const id = payload.slice(4);
      if (ingredientById.has(id)) {
        setSlotAt(targetIdx, id);
      }
      return;
    }
    if (payload.startsWith('slot:')) {
      const fromIdx = Number(payload.slice(5));
      if (Number.isInteger(fromIdx) && fromIdx >= 0 && fromIdx < totalSlots && fromIdx !== targetIdx) {
        const next = [...normalizedSlots];
        const tmp = next[targetIdx] ?? null;
        next[targetIdx] = next[fromIdx] ?? null;
        next[fromIdx] = tmp;
        setRawSlots(next);
      }
    }
  };

  const renderIcon = (icon?: PixelIconName | ReactNode, size = 18) => {
    if (!icon) return <PixelIcon name="sparkles" size={size} />;
    if (typeof icon === 'string') return <PixelIcon name={icon as PixelIconName} size={size} />;
    return icon;
  };

  return (
    <div className={cx('ms-craft', cornerClasses(corners, borderStyle), className)} {...rest}>
      <div className="ms-craft__header">
        <span className="ms-craft__title">{title}</span>
        <button type="button" className="ms-craft__clear" onClick={clearAll}>
          Limpiar
        </button>
      </div>

      {showPalette && ingredients.length > 0 && (
        <div className="ms-craft__palette" role="group" aria-label="Ingredientes disponibles">
          {ingredients.map((ing) => {
            const active = brushId === ing.id;
            return (
              <button
                key={ing.id}
                type="button"
                draggable
                aria-pressed={active}
                className={cx('ms-craft__ing', active && 'ms-craft__ing--active')}
                onDragStart={(e) => {
                  if (e.dataTransfer) {
                    e.dataTransfer.effectAllowed = 'copy';
                    e.dataTransfer.setData('text/plain', `ing:${ing.id}`);
                  }
                }}
                onClick={() => setBrushId(active ? null : ing.id)}
              >
                <span
                  className="ms-craft__ing-icon"
                  style={ing.color ? { color: ing.color } : undefined}
                  aria-hidden="true"
                >
                  {renderIcon(ing.icon, 14)}
                </span>
                <span>{ing.name}</span>
              </button>
            );
          })}
        </div>
      )}

      <div className="ms-craft__workbench">
        <div
          className="ms-craft__grid"
          role="group"
          aria-label={`Grilla de crafteo ${gridSize} por ${gridSize}`}
          style={{ gridTemplateColumns: `repeat(${gridSize}, 54px)` }}
        >
          {normalizedSlots.map((ingId, idx) => {
            const ing = ingId ? ingredientById.get(ingId) : undefined;
            const isOver = dragOverIdx === idx;
            return (
              <button
                key={idx}
                type="button"
                data-craft-slot={idx}
                draggable={Boolean(ing)}
                aria-label={
                  ing
                    ? `Casilla ${idx + 1}: ${ing.name} (clic para quitar o reemplazar)`
                    : `Casilla ${idx + 1}: vacía`
                }
                className={cx(
                  'ms-craft__slot',
                  ing && 'ms-craft__slot--filled',
                  isOver && 'ms-craft__slot--over',
                )}
                onDragStart={(e) => {
                  if (!ing || !e.dataTransfer) return;
                  e.dataTransfer.effectAllowed = 'move';
                  e.dataTransfer.setData('text/plain', `slot:${idx}`);
                }}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOverIdx(idx);
                }}
                onDragLeave={() => setDragOverIdx((cur) => (cur === idx ? null : cur))}
                onDrop={(e) => handleDropOnSlot(e, idx)}
                onContextMenu={(e) => {
                  e.preventDefault();
                  setSlotAt(idx, null);
                }}
                onClick={() => {
                  if (ing && (!brushId || brushId === ing.id)) {
                    setSlotAt(idx, null);
                  } else if (brushId) {
                    setSlotAt(idx, brushId);
                  }
                }}
              >
                {ing ? (
                  <span
                    className="ms-craft__slot-icon"
                    style={ing.color ? { color: ing.color } : undefined}
                    aria-hidden="true"
                  >
                    {renderIcon(ing.icon, 20)}
                  </span>
                ) : (
                  <span className="ms-craft__slot-dot" aria-hidden="true" />
                )}
              </button>
            );
          })}
        </div>

        <div className="ms-craft__arrow" aria-hidden="true">
          <PixelIcon name="arrow-right" size={18} />
        </div>

        <div className="ms-craft__result-box">
          <div
            className={cx(
              'ms-craft__output',
              matchedRecipe && 'ms-craft__output--ready',
              matchedRecipe?.output.rarity && `ms-craft__output--${matchedRecipe.output.rarity}`,
            )}
            role="status"
            aria-label={
              matchedRecipe
                ? `Resultado listo: ${matchedRecipe.output.name}`
                : 'Sin receta coincidente'
            }
          >
            {matchedRecipe ? (
              <>
                <span aria-hidden="true">{renderIcon(matchedRecipe.output.icon, 22)}</span>
                {matchedRecipe.output.quantity && matchedRecipe.output.quantity > 1 && (
                  <span className="ms-craft__output-qty">x{matchedRecipe.output.quantity}</span>
                )}
              </>
            ) : (
              <span className="ms-craft__output-empty">?</span>
            )}
          </div>

          <div className="ms-craft__result-meta">
            <strong>{matchedRecipe ? matchedRecipe.output.name : 'Sin receta'}</strong>
            {matchedRecipe?.output.description && (
              <small>{matchedRecipe.output.description}</small>
            )}
            <button
              type="button"
              className="ms-craft__btn"
              disabled={!matchedRecipe}
              onClick={handleCraft}
            >
              {craftLabel}
            </button>
          </div>
        </div>
      </div>

      {statusMessage && (
        <div className="ms-craft__status" role="status">
          {statusMessage}
        </div>
      )}
    </div>
  );
}
