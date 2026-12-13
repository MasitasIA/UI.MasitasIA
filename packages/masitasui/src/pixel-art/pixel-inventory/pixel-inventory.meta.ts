import { defineItem } from '../../../meta';

export default defineItem({
  name: 'pixel-inventory',
  title: 'PixelInventory',
  category: 'pixel-art',
  description:
    'Grilla de inventario estilo RPG con rarezas (common, rare, epic, legendary), cantidades apilables, inspector de ítem y navegación con flechas.',
  files: ['pixel-inventory.tsx', 'pixel-inventory.css'],
  api: [
    {
      name: 'PixelInventory',
      extends: 'div',
      props: [
        { name: 'items', type: 'readonly (PixelInventoryItem | null)[]', required: true, description: 'Ítems en cada casilla.' },
        { name: 'slots', type: 'number', default: '12', description: 'Cantidad total de casillas.' },
        { name: 'columns', type: 'number', default: '4', description: 'Columnas de la grilla.' },
        { name: 'title', type: 'string', default: "'INVENTARIO'", description: 'Encabezado del inventario.' },
        { name: 'showInspector', type: 'boolean', default: 'true', description: 'Muestra detalle del ítem seleccionado.' },
        { name: 'onSelectItem', type: '(item, slotIndex) => void', description: 'Callback al seleccionar una casilla.' },
        { name: 'onUseItem', type: '(item, slotIndex) => void', description: 'Callback al activar el botón de uso.' },
      ],
    },
  ],
  examples: [{ name: 'basic', title: 'Mochila RPG interactiva' }],
  a11y: [
    'Grilla navegable con flechas (ArrowLeft, ArrowRight, ArrowUp, ArrowDown) y etiquetas descriptivas por rareza y cantidad.',
  ],
  keywords: ['rpg', 'inventory', 'grid', 'slots', 'game'],
});
