import { defineItem } from '../../../meta';

export default defineItem({
  name: 'bento-grid',
  title: 'BentoGrid',
  category: 'layouts',
  description: 'Mosaico asimétrico moderno construido sobre PixelPanel para landing pages, portfolios y resúmenes SaaS.',
  files: ['bento-grid.tsx', 'bento-grid.css'],
  api: [
    {
      name: 'BentoGrid',
      extends: 'div',
      props: [
        { name: 'columns', type: '2 | 3 | 4', default: '3', description: 'Columnas en escritorio.' },
      ],
    },
    {
      name: 'BentoItem',
      extends: 'div',
      props: [
        { name: 'title', type: 'ReactNode', required: true, description: 'Título de la celda.' },
        { name: 'description', type: 'ReactNode', description: 'Descripción legible.' },
        { name: 'colSpan', type: '1 | 2 | 3', default: '1', description: 'Columnas que ocupa.' },
        { name: 'rowSpan', type: '1 | 2', default: '1', description: 'Filas que ocupa.' },
      ],
    },
  ],
  playground: {
    component: 'BentoGrid',
    controls: {
      columns: { type: 'select', options: ['2', '3', '4'] },
    },
    defaults: {
      columns: '3',
    },
  },
  examples: [{ name: 'basic', title: 'Mosaico Bento de tres columnas' }],
  keywords: ['bento', 'showcase', 'landing', 'mosaic'],
});
