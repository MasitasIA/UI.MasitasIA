'use client';

import { useState } from 'react';
import {
  PixelInventory,
  type PixelInventoryItem,
} from '../../pixel-inventory/pixel-inventory';
import {
  PixelCraftingGrid,
  type CraftingIngredient,
  type CraftingRecipe,
} from '../pixel-crafting-grid';

const INGREDIENTS: CraftingIngredient[] = [
  { id: 'iron', name: 'Hierro', icon: 'code' },
  { id: 'crystal', name: 'Cristal', icon: 'star', color: 'var(--ms-color-primary-text)' },
  { id: 'ember', name: 'Brasa', icon: 'heart', color: 'var(--ms-color-danger-text)' },
];

const RECIPES: CraftingRecipe[] = [
  {
    id: 'pixel-blade',
    ingredients: ['iron', 'crystal'],
    output: {
      id: 'crafted-blade',
      name: 'Espada de Cristal',
      icon: 'sparkles',
      rarity: 'epic',
      description: 'Forjada en la mesa de crafteo',
    },
  },
  {
    id: 'fire-core',
    ingredients: ['crystal', 'ember'],
    output: {
      id: 'crafted-core',
      name: 'Núcleo Ígneo',
      icon: 'star',
      rarity: 'legendary',
      description: 'Energía térmica infinita',
    },
  },
];

export default function PixelCraftingGridAdvancedExample() {
  const [inventory, setInventory] = useState<Array<PixelInventoryItem | null>>([
    { id: 'starter-1', name: 'Poción Inicial', icon: 'heart', rarity: 'common', quantity: 2 },
    null,
    null,
    null,
  ]);

  const handleCraft = (_recipe: CraftingRecipe, output: CraftingRecipe['output']) => {
    setInventory((prev) => {
      const next = [...prev];
      const emptyIdx = next.findIndex((slot) => slot === null);
      const craftedItem: PixelInventoryItem = {
        id: `${output.id}-${Date.now()}`,
        name: output.name,
        description: output.description,
        rarity: output.rarity ?? 'rare',
        icon: output.icon,
        quantity: output.quantity ?? 1,
      };
      if (emptyIdx >= 0) {
        next[emptyIdx] = craftedItem;
      } else {
        next.push(craftedItem);
      }
      return next;
    });
  };

  return (
    <div style={{ display: 'grid', gap: 16, width: '100%' }}>
      <PixelCraftingGrid
        gridSize={2}
        ingredients={INGREDIENTS}
        recipes={RECIPES}
        defaultSlots={['iron', 'crystal', null, null]}
        onCraft={handleCraft}
      />
      <PixelInventory
        title="MOCHILA DEL JUGADOR"
        slots={Math.max(4, inventory.length)}
        columns={4}
        items={inventory}
        onItemsChange={setInventory}
      />
    </div>
  );
}
