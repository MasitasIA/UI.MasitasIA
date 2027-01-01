import { defineItem } from '../../../meta';

export default defineItem({
  name: 'popover',
  title: 'Popover',
  category: 'core',
  description: 'Panel flotante no modal anclado a un disparador con cierre por clic exterior, tecla Escape y volteo en bordes.',
  files: ['popover.tsx', 'popover.css'],
  api: [
    {
      name: 'Popover',
      props: [
        { name: 'trigger', type: 'ReactNode', required: true, description: 'Contenido del botón disparador.' },
        { name: 'title', type: 'ReactNode', description: 'Título opcional del panel.' },
        { name: 'placement', type: 'Placement', default: "'bottom-start'", description: 'Ubicación preferida.' },
        { name: 'open', type: 'boolean', description: 'Estado controlado.' },
        { name: 'onOpenChange', type: '(open: boolean) => void', description: 'Callback al abrir o cerrar.' },
      ],
    },
  ],
  playground: {
    component: 'Popover',
    childrenProp: 'children',
    controls: {
      trigger: { type: 'text' },
      title: { type: 'text' },
      placement: { type: 'select', options: ['bottom-start', 'bottom', 'bottom-end', 'top', 'left', 'right'] },
      children: { type: 'text' },
    },
    defaults: {
      trigger: 'Ver detalles',
      title: 'Región Sur #01',
      placement: 'bottom-start',
      children: 'Latencia actual: 18 ms. Todos los sistemas operativos.',
    },
  },
  examples: [{ name: 'basic', title: 'Panel rápido de filtros' }],
  a11y: [
    "Vincula el botón disparador mediante aria-expanded y cierra el panel flotante al pulsar Escape o hacer clic fuera.",
    "Mantiene orden de tabulación natural hacia los controles internos del popover.",
  ],
  keywords: ['flyout', 'overlay', 'floating'],
});
