import { defineItem } from '../../../meta';

export default defineItem({
  name: 'area-chart',
  title: 'AreaChart',
  category: 'data-viz',
  description:
    'Gráfico de áreas SVG con identidad Pixel Art (escalonado o lineal), soporte para múltiples series, áreas apiladas, cortes limpios ante datos faltantes, ejes configurables, leyenda interactiva y tooltips accesibles.',
  files: ['area-chart.tsx', 'area-chart.css'],
  api: [
    {
      name: 'AreaChart',
      extends: 'div',
      props: [
        { name: 'labels', type: 'readonly string[]', required: true, description: 'Etiquetas del eje X.' },
        { name: 'series', type: 'readonly AreaChartSeries[]', required: true, description: 'Series de valores (admite null para datos faltantes).' },
        { name: 'stacked', type: 'boolean', default: 'false', description: 'Apila las áreas verticalmente.' },
        { name: 'stepped', type: 'boolean', default: 'true', description: 'Traza escalones ortogonales Pixel Art.' },
        { name: 'height', type: 'number', default: '220', description: 'Altura del SVG en píxeles.' },
        { name: 'showGrid', type: 'boolean', default: 'true', description: 'Muestra grilla horizontal y etiquetas del eje Y.' },
        { name: 'yMin', type: 'number', description: 'Límite inferior explícito del eje Y.' },
        { name: 'yMax', type: 'number', description: 'Límite superior explícito del eje Y.' },
        { name: 'formatY', type: '(value: number) => string', description: 'Formateador para valores del eje Y.' },
        { name: 'formatX', type: '(label: string, index: number) => string', description: 'Formateador para etiquetas del eje X.' },
        { name: 'showLegend', type: 'boolean', default: 'true', description: 'Muestra leyenda interactiva para filtrar series.' },
        { name: 'showTooltip', type: 'boolean', default: 'true', description: 'Muestra detalle del punto enfocado.' },
        { name: 'onInvalid', type: '(reasons: string[]) => void', description: 'Notifica valores NaN, Infinity o negativos en modo apilado.' },
      ],
    },
  ],
  examples: [
    { name: 'basic', title: 'Áreas escalonadas multi-serie' },
    { name: 'advanced', title: 'Áreas apiladas con datos faltantes y ejes formateados' },
  ],
  a11y: [
    'Cada punto de datos es enfocable por teclado (tabIndex=0) y anuncia serie, etiqueta X y valor exacto.',
    'Los botones de leyenda exponen aria-pressed para alternar visibilidad de series sin depender solo del color.',
    'Respeta prefers-reduced-motion eliminando transiciones y expone alertas role="alert" ante datos no finitos.',
  ],
  keywords: ['chart', 'area', 'stacked', 'series', 'analytics', 'metrics', 'svg'],
});
