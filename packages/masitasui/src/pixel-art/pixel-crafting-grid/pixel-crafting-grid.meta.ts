import { defineItem } from '../../../meta';

export default defineItem({
  name: 'pixel-crafting-grid',
  title: 'PixelCraftingGrid',
  category: 'pixel-art',
  description:
    'Mesa de crafteo Pixel Art 2×2 o 3×3 autónoma con motor de recetas posicionales (shaped) y sin orden fijo (shapeless), paleta interactiva, drag & drop, teclado accesible y vista previa de resultados.',
  files: ['pixel-crafting-grid.tsx', 'pixel-crafting-grid.css'],
  api: [
    {
      name: 'PixelCraftingGrid',
      extends: 'div',
      props: [
        { name: 'gridSize', type: '2 | 3', default: '3', description: 'Tamaño del tablero cuadrado (2×2 o 3×3).' },
        { name: 'ingredients', type: 'readonly CraftingIngredient[]', required: true, description: 'Ingredientes disponibles para colocar en la grilla.' },
        { name: 'recipes', type: 'readonly CraftingRecipe[]', required: true, description: 'Recetas válidas con patrón posicional o ingredientes sin orden.' },
        { name: 'slots', type: 'ReadonlyArray<string | null>', description: 'Estado controlado de las casillas.' },
        { name: 'defaultSlots', type: 'ReadonlyArray<string | null>', description: 'Estado inicial de las casillas.' },
        { name: 'onSlotsChange', type: '(nextSlots: Array<string | null>) => void', description: 'Se dispara al modificar el tablero.' },
        { name: 'onCraft', type: '(recipe: CraftingRecipe, output: CraftingOutput) => void', description: 'Se ejecuta al confirmar el crafteo.' },
        { name: 'consumeOnCraft', type: 'boolean', default: 'true', description: 'Limpia la grilla al craftear.' },
        {
          name: 'corners',
          type: "'sharp' | 'pixel' | 'pixel-lg' | 'pixel-xl' | 'pill' | 'circle'",
          description: 'Geometría pixel art de las esquinas.',
        },
        {
          name: 'borderStyle',
          type: "'solid' | 'bevel' | 'double' | 'dashed' | 'none'",
          description: 'Acabado visual del borde (sólido, bisel 3D, doble RPG, discontinuo o sin borde).',
        },
      ],
    },
  ],
  examples: [
    { name: 'basic', title: 'Mesa de crafteo 2×2 autónoma' },
    { name: 'advanced', title: 'Integración con PixelInventory' },
  ],
  a11y: [
    'Alternativa completa por clic y teclado a drag & drop: seleccioná un ingrediente en la paleta y colocalo en cualquier casilla con Enter o Espacio.',
    'Anuncia el resultado listo y confirmaciones de crafteo en regiones role="status".',
    'Todas las casillas tienen aria-label descriptivo con número de casilla e ingrediente actual.',
  ],
  keywords: ['crafting', 'rpg', 'grid', 'recipes', 'inventory', 'game', 'drag-and-drop'],
});
