import { defineItem } from '../../../meta';

export default defineItem({
  name: 'command-palette',
  title: 'CommandPalette',
  category: 'core',
  description:
    'Paleta de comandos rápida (estilo Ctrl+K / Cmd+K) sobre <dialog>, con búsqueda normalizada sin acentos, grupos y navegación completa por teclado.',
  files: ['command-palette.tsx', 'command-palette.css'],
  api: [
    {
      name: 'CommandPalette',
      props: [
        { name: 'open', type: 'boolean', required: true, description: 'Controla si la paleta está abierta.' },
        { name: 'onClose', type: '() => void', required: true, description: 'Se ejecuta al cerrar o seleccionar.' },
        { name: 'items', type: 'readonly CommandPaletteItem[]', required: true, description: 'Comandos buscables.' },
        { name: 'title', type: 'ReactNode', description: 'Título del diálogo.' },
        { name: 'placeholder', type: 'string', description: 'Placeholder del buscador.' },
        { name: 'emptyMessage', type: 'string', description: 'Mensaje cuando no hay resultados.' },
        { name: 'maxResults', type: 'number', default: '16', description: 'Cantidad máxima de resultados visibles.' },
      ],
    },
  ],
  examples: [{ name: 'basic', title: 'Paleta de comandos interactiva' }],
  a11y: [
    'Hereda top-layer, foco contenido y cierre por Escape de Modal (<dialog>.showModal()).',
    'Expone combobox + listbox navegable con ArrowUp, ArrowDown y Enter.',
  ],
  keywords: ['cmdk', 'ctrl+k', 'search', 'spotlight', 'quick-open'],
});
