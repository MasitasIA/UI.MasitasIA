import { defineItem } from '../../../meta';

export default defineItem({
  name: 'gauge-chart',
  title: 'GaugeChart',
  category: 'data-viz',
  description:
    'Medidor semicircular SVG de bloques pixelados con umbrales de color automáticos o personalizados y semántica accesible role="meter".',
  files: ['gauge-chart.tsx', 'gauge-chart.css'],
  api: [
    {
      name: 'GaugeChart',
      extends: 'div',
      props: [
        { name: 'value', type: 'number', required: true, description: 'Valor actual del medidor.' },
        { name: 'min', type: 'number', default: '0', description: 'Valor mínimo.' },
        { name: 'max', type: 'number', default: '100', description: 'Valor máximo.' },
        { name: 'label', type: 'string', default: "'RENDIMIENTO'", description: 'Etiqueta descriptiva.' },
        { name: 'unit', type: 'string', default: "'%'", description: 'Unidad mostrada junto al valor.' },
        { name: 'segments', type: 'number', default: '16', description: 'Cantidad de bloques del arco.' },
        { name: 'tone', type: "'auto' | 'primary' | 'accent' | 'warning' | 'danger'", default: "'auto'", description: 'Color del arco activo.' },
      ],
    },
  ],
  playground: {
    component: 'GaugeChart',
    controls: {
      value: { type: 'number', min: 0, max: 100, step: 5 },
      label: { type: 'text' },
      unit: { type: 'text' },
      segments: { type: 'number', min: 8, max: 24, step: 2 },
      tone: { type: 'select', options: ['auto', 'primary', 'accent', 'warning', 'danger'] },
    },
    defaults: {
      value: 82,
      label: 'LIGHTHOUSE',
      unit: '%',
      segments: 16,
      tone: 'auto',
    },
  },
  examples: [{ name: 'basic', title: 'Medidor de métricas en vivo' }],
  a11y: ['Usa role="meter" con aria-valuemin, aria-valuemax, aria-valuenow y aria-label.'],
  keywords: ['gauge', 'meter', 'speedometer', 'kpi', 'chart'],
});
