import { defineItem } from '../../../meta';

export default defineItem({
  name: 'breadcrumb',
  title: 'Breadcrumb',
  category: 'core',
  description: 'Rastro jerárquico semántico sobre <nav> y <ol> con separadores pixelados y aria-current="page".',
  files: ['breadcrumb.tsx', 'breadcrumb.css'],
  api: [
    {
      name: 'Breadcrumb',
      extends: 'nav',
      props: [
        { name: 'separator', type: 'ReactNode', description: 'Separador personalizado entre niveles.' },
        { name: 'label', type: 'string', default: "'Ruta de navegación'", description: 'aria-label del <nav>.' },
      ],
    },
    {
      name: 'BreadcrumbItem',
      props: [
        { name: 'href', type: 'string', description: 'Destino del enlace.' },
        { name: 'current', type: 'boolean', default: 'false', description: 'Marca la página actual.' },
      ],
    },
  ],
  examples: [{ name: 'basic', title: 'Jerarquía de tres niveles' }],
  a11y: [
    "Renderiza <nav aria-label=\"Ruta de navegación\"> con lista ordenada <ol> semántica.",
    "Marca la página activa con aria-current=\"page\" para orientar a lectores de pantalla.",
  ],
  keywords: ['navigation', 'path', 'trail'],
});
