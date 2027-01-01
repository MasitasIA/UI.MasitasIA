import { defineItem } from '../../../meta';

export default defineItem({
  name: 'pagination',
  title: 'Pagination',
  category: 'core',
  description: 'Paginador accesible con truncamiento automático por elipsis, botones anterior/siguiente y aria-current="page".',
  files: ['pagination.tsx', 'pagination.css'],
  api: [
    {
      name: 'Pagination',
      extends: 'nav',
      props: [
        { name: 'page', type: 'number', required: true, description: 'Página actual (1-indexada).' },
        { name: 'totalPages', type: 'number', required: true, description: 'Total de páginas disponibles.' },
        { name: 'onPageChange', type: '(page: number) => void', required: true, description: 'Callback al seleccionar página.' },
        { name: 'siblingCount', type: 'number', default: '1', description: 'Cantidad de páginas vecinas visibles.' },
      ],
    },
  ],
  playground: {
    component: 'Pagination',
    controls: {
      totalPages: { type: 'number', min: 3, max: 30, step: 1 },
      siblingCount: { type: 'number', min: 0, max: 3, step: 1 },
    },
    defaults: {
      totalPages: 12,
      siblingCount: 1,
    },
  },
  examples: [{ name: 'basic', title: 'Paginación interactiva de 12 páginas' }],
  a11y: [
    "Envuelve los controles en <nav aria-label=\"Paginación\"> e identifica la página actual con aria-current=\"page\".",
    "Cada botón incluye aria-label explícito (\"Ir a página N\", \"Página anterior\", \"Página siguiente\").",
  ],
  keywords: ['pager', 'pages', 'table'],
});
