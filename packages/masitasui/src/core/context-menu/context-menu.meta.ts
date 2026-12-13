import { defineItem } from '../../../meta';

export default defineItem({
  name: 'context-menu',
  title: 'ContextMenu',
  category: 'core',
  description:
    'Menú contextual activado por clic derecho o teclado (Shift+F10 / ContextMenu) con ajuste automático al viewport, atajos y navegación con flechas.',
  files: ['context-menu.tsx', 'context-menu.css'],
  api: [
    {
      name: 'ContextMenu',
      extends: 'div',
      props: [
        { name: 'items', type: 'readonly ContextMenuItem[]', required: true, description: 'Acciones del menú contextual.' },
        { name: 'menuLabel', type: 'string', default: "'Menú contextual'", description: 'Etiqueta accesible del menú.' },
        { name: 'children', type: 'ReactNode', required: true, description: 'Área interactiva que dispara el menú.' },
      ],
    },
  ],
  examples: [{ name: 'basic', title: 'Área con clic derecho' }],
  a11y: [
    'Soporta activación con Shift+F10 o tecla ContextMenu, navegación con ArrowUp/ArrowDown/Home/End y cierre con Escape.',
  ],
  keywords: ['right-click', 'menu', 'popup', 'actions'],
});
