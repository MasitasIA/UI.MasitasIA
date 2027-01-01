import { defineItem } from '../../../meta';

export default defineItem({
  name: 'heatmap-grid',
  title: 'HeatmapGrid',
  category: 'data-viz',
  description: 'Matriz de intensidad por bloques para contribuciones, frecuencia de uso o disponibilidad.',
  files: ['heatmap-grid.tsx', 'heatmap-grid.css'],
  api: [
    {
      name: 'HeatmapGrid',
      extends: 'div',
      props: [
        { name: 'cells', type: 'readonly HeatmapCell[]', required: true, description: 'Celdas { label, value }.' },
        { name: 'columns', type: 'number', default: '12', description: 'Cantidad de columnas.' },
      ],
    },
  ],
  playground: {
    component: 'HeatmapGrid',
    controls: {
      columns: { type: 'number', min: 4, max: 18, step: 1 },
    },
    defaults: {
      columns: 12,
    },
  },
  examples: [{ name: 'basic', title: 'Actividad de 36 días' }],
  a11y: [
    "Cada celda expone etiqueta accesible con coordenadas y valor numérico para lectores de pantalla.",
    "No depende exclusivamente de la intensidad cromática al acompañarse de leyenda y tooltips textuales.",
  ],
  keywords: ['contributions', 'calendar', 'matrix'],
});
