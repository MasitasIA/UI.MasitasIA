import { defineItem } from '../../../meta';

export default defineItem({
  name: 'sidebar',
  title: 'Sidebar',
  category: 'core',
  description: 'Panel lateral de navegación por secciones con soporte de iconos, contadores, modo colapsado y aria-current="page".',
  files: ['sidebar.tsx', 'sidebar.css'],
  api: [
    {
      name: 'Sidebar',
      extends: 'aside',
      props: [
        { name: 'header', type: 'ReactNode', description: 'Cabecera fija.' },
        { name: 'footer', type: 'ReactNode', description: 'Pie fijo.' },
        { name: 'collapsed', type: 'boolean', default: 'false', description: 'Modo compacto de solo iconos.' },
      ],
    },
    {
      name: 'SidebarItem',
      props: [
        { name: 'active', type: 'boolean', default: 'false', description: 'Resalta el destino actual.' },
        { name: 'icon', type: 'ReactNode', description: 'Icono lateral.' },
        { name: 'badge', type: 'ReactNode', description: 'Insignia o contador a la derecha.' },
        { name: 'href', type: 'string', description: 'Si se pasa, renderiza un enlace <a>.' },
      ],
    },
  ],
  playground: {
    component: 'Sidebar',
    controls: {
      collapsed: { type: 'boolean' },
    },
    defaults: {
      collapsed: false,
    },
  },
  examples: [{ name: 'basic', title: 'Navegación lateral por secciones' }],
  a11y: [
    "Renderiza región de navegación lateral con soporte para aria-current=\"page\" en el ítem activo.",
    "Los grupos y enlaces mantienen foco visible claro y contraste WCAG AA en ambos temas.",
  ],
  keywords: ['aside', 'drawer', 'rail', 'nav'],
});
