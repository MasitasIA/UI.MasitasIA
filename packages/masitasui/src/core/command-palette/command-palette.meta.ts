import { defineItem } from '../../../meta';

export default defineItem({
  name: 'command-palette',
  title: 'CommandPalette',
  category: 'core',
  description:
    'Paleta de comandos rápida (estilo Ctrl+K / Cmd+K) sobre <dialog>, con historial reciente, grupos personalizables, registro dinámico de comandos contextuales, atajos de teclado y navegación completa.',
  files: ['command-palette.tsx', 'command-palette.css'],
  api: [
    {
      name: 'CommandPalette',
      props: [
        { name: 'open', type: 'boolean', required: true, description: 'Controla si la paleta está abierta.' },
        { name: 'onClose', type: '() => void', required: true, description: 'Se ejecuta al cerrar o seleccionar.' },
        { name: 'items', type: 'readonly CommandPaletteItem[]', required: true, description: 'Comandos base disponibles.' },
        { name: 'enableRecent', type: 'boolean', default: 'false', description: 'Muestra sección superior con últimos comandos ejecutados.' },
        { name: 'recentIds', type: 'string[]', description: 'Historial reciente controlado.' },
        { name: 'onRecentChange', type: '(ids: string[]) => void', description: 'Callback al actualizar el historial reciente.' },
        { name: 'recentStorageKey', type: 'string | null', default: 'null', description: 'Clave opcional en localStorage para persistir recientes.' },
        { name: 'maxRecent', type: 'number', default: '4', description: 'Cantidad máxima de recientes mostrados.' },
        { name: 'groupOrder', type: 'readonly string[]', description: 'Orden personalizado de grupos.' },
        { name: 'renderGroupHeader', type: '(group: string) => ReactNode', description: 'Renderizador personalizado para cabeceras de grupo.' },
        { name: 'title', type: 'ReactNode', description: 'Título del diálogo.' },
        { name: 'placeholder', type: 'string', description: 'Placeholder del buscador.' },
        { name: 'emptyMessage', type: 'string', description: 'Mensaje cuando no hay resultados.' },
        { name: 'maxResults', type: 'number', default: '16', description: 'Cantidad máxima de resultados visibles.' },
      ],
    },
    {
      name: 'CommandPaletteProvider / useRegisterCommands',
      props: [
        { name: 'commands', type: 'readonly CommandPaletteItem[]', required: true, description: 'Comandos dinámicos registrados mientras el componente hijo permanece montado.' },
      ],
    },
  ],
  examples: [
    { name: 'basic', title: 'Paleta de comandos interactiva' },
    { name: 'advanced', title: 'Historial reciente, grupos y comandos dinámicos' },
  ],
  a11y: [
    'Hereda top-layer, foco contenido y cierre por Escape de Modal (<dialog>.showModal()).',
    'Expone combobox + listbox navegable con ArrowUp, ArrowDown, Home, End y Enter.',
    'Desglosa atajos de teclado en elementos <kbd> semánticos con etiqueta accesible.',
  ],
  keywords: ['cmdk', 'ctrl+k', 'search', 'spotlight', 'quick-open', 'shortcuts', 'recent'],
});
