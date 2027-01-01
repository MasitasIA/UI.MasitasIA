import { defineItem } from '../../../meta';

export default defineItem({
  name: 'grid',
  title: 'Grid',
  category: 'layouts',
  description: 'Grilla CSS responsiva por cantidad de columnas o por ancho mínimo auto-fit.',
  files: ['grid.tsx', 'grid.css'],
  api: [
    {
      name: 'Grid',
      extends: 'div',
      props: [
        { name: 'columns', type: 'number', default: '3', description: 'Número de columnas en escritorio.' },
        { name: 'minItemWidth', type: 'number | string', description: 'Activa auto-fit minmax() con este ancho mínimo.' },
        { name: 'gap', type: '0..12 | string', default: '4', description: 'Separación entre celdas.' },
      ],
    },
  ],
  playground: {
    component: 'Grid',
    controls: {
      columns: { type: 'number', min: 1, max: 4, step: 1 },
      gap: { type: 'number', min: 1, max: 8, step: 1 },
    },
    defaults: {
      columns: 3,
      gap: 3,
    },
  },
  examples: [{ name: 'basic', title: 'Grilla fluida auto-fit' }],
  a11y: [
    "Mantiene correspondencia entre orden visual y orden de foco del teclado.",
    "Sus columnas responsivas evitan solapamientos al ampliar el zoom del navegador al 200%.",
  ],
  keywords: ['css-grid', 'columns', 'responsive'],
});
