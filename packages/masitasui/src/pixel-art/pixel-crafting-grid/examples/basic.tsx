import { PixelCraftingGrid, type CraftingIngredient, type CraftingRecipe } from '../pixel-crafting-grid';

const INGREDIENTS: CraftingIngredient[] = [
  { id: 'herb', name: 'Hierba', icon: 'sparkles', color: 'var(--ms-color-success-text)' },
  { id: 'gem', name: 'Gema', icon: 'star', color: 'var(--ms-color-primary-text)' },
  { id: 'heart', name: 'Esencia', icon: 'heart', color: 'var(--ms-color-danger-text)' },
];

const RECIPES: CraftingRecipe[] = [
  {
    id: 'super-potion',
    ingredients: ['herb', 'heart'],
    output: {
      id: 'potion-plus',
      name: 'Poción Suprema',
      icon: 'heart',
      quantity: 2,
      rarity: 'rare',
      description: 'Restaura +80 HP al instante',
    },
  },
  {
    id: 'astral-charm',
    pattern: ['gem', 'gem', null, 'heart'],
    output: {
      id: 'charm',
      name: 'Amuleto Astral',
      icon: 'sparkles',
      rarity: 'legendary',
      description: '+15% probabilidad crítica',
    },
  },
];

export default function PixelCraftingGridBasicExample() {
  return (
    <PixelCraftingGrid
      gridSize={2}
      ingredients={INGREDIENTS}
      recipes={RECIPES}
      defaultSlots={['herb', 'heart', null, null]}
    />
  );
}
