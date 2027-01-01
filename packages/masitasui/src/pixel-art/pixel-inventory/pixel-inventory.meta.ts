import { defineItem } from '../../../meta';

export default defineItem({
  name: 'pixel-inventory',
  title: 'PixelInventory',
  category: 'pixel-art',
  description:
    'Sistema de inventario RPG completo con drag & drop, apilamiento con límite máximo, ranuras de equipamiento, casillas especializadas o bloqueadas, rarezas personalizables y control total por props.',
  files: ['pixel-inventory.tsx', 'pixel-inventory.css'],
  api: [
    {
      name: 'PixelInventory',
      extends: 'div',
      props: [
        { name: 'items', type: 'readonly (PixelInventoryItem | null)[]', description: 'Estado controlado de las casillas.' },
        { name: 'defaultItems', type: 'readonly (PixelInventoryItem | null)[]', description: 'Estado inicial no controlado.' },
        { name: 'onItemsChange', type: '(items) => void', description: 'Callback al mover, apilar, equipar o eliminar.' },
        { name: 'rows', type: 'number', description: 'Cantidad de filas (calcula rows * columns casillas).' },
        { name: 'columns', type: 'number', default: '4', description: 'Columnas de la grilla.' },
        { name: 'slots', type: 'number', default: '12', description: 'Casillas totales si no se usa rows.' },
        { name: 'slotSpecs', type: 'Record<number, InventorySlotSpec>', description: 'Restricciones por casilla (categoría o bloqueo).' },
        { name: 'equipmentSlots', type: 'readonly EquipmentSlotSpec[]', description: 'Ranuras de equipamiento del personaje.' },
        { name: 'customRarities', type: 'Record<string, CustomRarityStyle>', description: 'Estilos de rarezas personalizadas.' },
        { name: 'allowDragAndDrop', type: 'boolean', default: 'true', description: 'Activa drag & drop y tecla M para mover con teclado.' },
        { name: 'allowRemove', type: 'boolean', default: 'false', description: 'Permite descartar ítems no bloqueados.' },
        { name: 'onMoveItem', type: '(from, to, nextItems) => void', description: 'Evento al mover o apilar entre casillas.' },
        { name: 'onUseItem', type: '(item, slotIndex) => void', description: 'Evento al usar el objeto activo.' },
        { name: 'onRemoveItem', type: '(item, slotIndex) => void', description: 'Evento al eliminar un objeto.' },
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
    { name: 'basic', title: 'Mochila RPG interactiva' },
    { name: 'advanced', title: 'Drag & drop, apilamiento, equipo y slots especializados' },
  ],
  a11y: [
    'Navegación espacial con flechas y alternativa completa al drag & drop con teclado (tecla M o botón "Mover" en el inspector + Enter).',
    'Anuncia movimientos, apilamientos, bloqueos y restricciones en una región role="status" (aria-live="polite").',
  ],
  keywords: ['rpg', 'inventory', 'grid', 'slots', 'drag-and-drop', 'equipment'],
});
