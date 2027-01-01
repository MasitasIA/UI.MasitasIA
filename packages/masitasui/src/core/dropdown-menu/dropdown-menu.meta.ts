import { defineItem } from '../../../meta';

export default defineItem({
  name: 'dropdown-menu',
  title: 'DropdownMenu',
  category: 'core',
  description: 'Menú desplegable de acciones con patrón WAI-ARIA menu/menuitem, atajos visuales y navegación por flechas.',
  files: ['dropdown-menu.tsx', 'dropdown-menu.css'],
  api: [
    {
      name: 'DropdownMenu',
      props: [
        { name: 'trigger', type: 'ReactNode', required: true, description: 'Etiqueta del botón disparador.' },
        { name: 'placement', type: 'Placement', default: "'bottom-start'", description: 'Posición del menú.' },
      ],
    },
    {
      name: 'DropdownItem',
      extends: 'button',
      props: [
        { name: 'icon', type: 'ReactNode', description: 'Icono a la izquierda.' },
        { name: 'shortcut', type: 'string', description: 'Atajo mostrado a la derecha.' },
        { name: 'tone', type: "'default' | 'danger'", default: "'default'", description: 'Resalta acciones destructivas.' },
        { name: 'onSelect', type: '() => void', description: 'Acción al elegir el ítem.' },
      ],
    },
  ],
  playground: {
    component: 'DropdownMenu',
    controls: {
      trigger: { type: 'text' },
      placement: { type: 'select', options: ['bottom-start', 'bottom-end', 'top-start', 'top-end'] },
      showChevron: { type: 'boolean' },
    },
    defaults: {
      trigger: 'Acciones',
      placement: 'bottom-start',
      showChevron: true,
    },
  },
  examples: [{ name: 'basic', title: 'Menú de acciones contextuales' }],
  a11y: [
    "Gestiona apertura con teclado, navegación con flechas (ArrowUp/ArrowDown), cierre con Escape y retorno de foco al disparador.",
    "Cada acción deshabilitada conserva estado semántico y no se ejecuta accidentalmente con Enter.",
  ],
  keywords: ['menu', 'context-menu', 'actions'],
});
