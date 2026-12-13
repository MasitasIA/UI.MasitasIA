import { defineItem } from '../../../meta';

export default defineItem({
  name: 'donut-chart',
  title: 'DonutChart',
  category: 'data-viz',
  description:
    'Gráfico de dona SVG inline sin dependencias externas con leyenda interactiva, valor central dinámico y paleta de tokens --ms-color-chart-*.',
  files: ['donut-chart.tsx', 'donut-chart.css'],
  api: [
    {
      name: 'DonutChart',
      extends: 'div',
      props: [
        { name: 'data', type: 'readonly DonutChartDatum[]', required: true, description: 'Segmentos { label, value, color? }.' },
        { name: 'size', type: 'number', default: '180', description: 'Diámetro del gráfico en px.' },
        { name: 'thickness', type: 'number', default: '28', description: 'Grosor del anillo en px.' },
        { name: 'centerLabel', type: 'string', default: "'TOTAL'", description: 'Etiqueta central por defecto.' },
        { name: 'showLegend', type: 'boolean', default: 'true', description: 'Muestra leyenda interactiva lateral.' },
      ],
    },
  ],
  examples: [{ name: 'basic', title: 'Distribución por categoría' }],
  keywords: ['chart', 'pie', 'donut', 'svg', 'analytics'],
});
