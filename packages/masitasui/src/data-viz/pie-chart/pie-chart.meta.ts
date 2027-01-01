import { defineItem } from '../../../meta';

export default defineItem({
  name: 'pie-chart',
  title: 'PieChart',
  category: 'data-viz',
  description:
    'Gráfico circular SVG completo que reutiliza el motor polar compartido con DonutChart, con etiquetas porcentuales, separación del sector activo, leyendas configurables, tooltips y estados seguros sin datos.',
  files: ['pie-chart.tsx', 'pie-chart.css'],
  api: [
    {
      name: 'PieChart',
      extends: 'div',
      props: [
        { name: 'data', type: 'readonly PieChartDatum[]', required: true, description: 'Segmentos con label, value y color opcional.' },
        { name: 'size', type: 'number', default: '188', description: 'Diámetro del gráfico en píxeles.' },
        { name: 'showPercentages', type: 'boolean', default: 'true', description: 'Imprime porcentajes dentro de sectores amplios.' },
        { name: 'explodeActive', type: 'boolean', default: 'true', description: 'Separa levemente el sector activo.' },
        { name: 'showLegend', type: 'boolean', default: 'true', description: 'Muestra leyenda interactiva.' },
        { name: 'legendPosition', type: "'right' | 'bottom'", default: "'right'", description: 'Posición de la leyenda respecto al círculo.' },
        { name: 'showTooltip', type: 'boolean', default: 'true', description: 'Muestra tooltip del segmento enfocado.' },
        { name: 'emptyMessage', type: 'string', description: 'Texto mostrado cuando la suma total es 0.' },
        { name: 'onInvalid', type: '(reasons: string[]) => void', description: 'Notifica valores NaN, Infinity o negativos.' },
      ],
    },
  ],
  examples: [
    { name: 'basic', title: 'Distribución circular con porcentajes' },
    { name: 'advanced', title: 'Leyenda inferior, tooltips personalizados y estado vacío' },
  ],
  a11y: [
    'Cada sector es navegable con teclado (role="button", tabIndex=0, aria-pressed) y anuncia etiqueta, valor y porcentaje.',
    'La leyenda sincroniza el foco con el sector correspondiente y ofrece lectura textual completa.',
    'Expone estados de datos inválidos con role="alert" y estado vacío con role="status".',
  ],
  keywords: ['pie', 'chart', 'circular', 'percentage', 'distribution', 'svg'],
});
