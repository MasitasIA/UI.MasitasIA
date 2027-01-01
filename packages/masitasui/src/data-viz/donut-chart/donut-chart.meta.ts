import { defineItem } from '../../../meta';

export default defineItem({
  name: 'donut-chart',
  title: 'DonutChart',
  category: 'data-viz',
  description:
    'Gráfico de dona SVG inline sin dependencias con validación numérica estricta, estados de total cero, tooltips configurables, leyendas personalizables y soporte de teclado.',
  files: ['donut-chart.tsx', 'donut-chart.css'],
  api: [
    {
      name: 'DonutChart',
      extends: 'div',
      props: [
        { name: 'data', type: 'readonly DonutChartDatum[]', required: true, description: 'Segmentos { id?, label, value, color? }.' },
        { name: 'size', type: 'number', default: '180', description: 'Diámetro del gráfico en px.' },
        { name: 'thickness', type: 'number', default: '28', description: 'Grosor del anillo en px.' },
        { name: 'centerLabel', type: 'string', default: "'TOTAL'", description: 'Etiqueta central cuando no hay segmento activo.' },
        { name: 'emptyMessage', type: 'string', description: 'Mensaje accesible cuando el total es cero.' },
        { name: 'showLegend', type: 'boolean', default: 'true', description: 'Muestra leyenda interactiva.' },
        { name: 'legendPosition', type: "'right' | 'bottom'", default: "'right'", description: 'Ubicación de la leyenda.' },
        { name: 'showTooltip', type: 'boolean', default: 'true', description: 'Muestra tooltip al enfocar o pasar el cursor.' },
        { name: 'formatTooltip', type: '(segment) => ReactNode', description: 'Formateador personalizado del tooltip.' },
        { name: 'onInvalid', type: '(reasons: string[]) => void', description: 'Se dispara si algún valor es NaN, infinito o negativo.' },
      ],
    },
  ],
  playground: {
    component: 'DonutChart',
    controls: {
      size: { type: 'number', min: 120, max: 260, step: 10 },
      thickness: { type: 'number', min: 14, max: 52, step: 2 },
      centerLabel: { type: 'text' },
      legendPosition: { type: 'select', options: ['right', 'bottom'] },
      showLegend: { type: 'boolean' },
      showTooltip: { type: 'boolean' },
    },
    defaults: {
      size: 180,
      thickness: 28,
      centerLabel: 'TOTAL',
      legendPosition: 'right',
      showLegend: true,
      showTooltip: true,
    },
  },
  examples: [
    { name: 'basic', title: 'Distribución por categoría' },
    { name: 'advanced', title: 'Tooltip personalizado y valores en cero' },
  ],
  a11y: [
    'Cada sector y cada ítem de la leyenda son enfocables por teclado con aria-pressed y lectura en vivo (aria-live="polite").',
    'Respeta prefers-reduced-motion y anuncia explícitamente estados vacíos o datos inválidos (role="alert").',
  ],
  keywords: ['chart', 'pie', 'donut', 'svg', 'analytics'],
});
