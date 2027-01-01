import { defineItem } from '../../../meta';

export default defineItem({
  name: 'gauge-chart',
  title: 'GaugeChart',
  category: 'data-viz',
  description:
    'Medidor semicircular SVG de bloques pixelados con validación estricta de rangos, soporte de escalas negativas, tramos de color personalizables y semántica role="meter".',
  files: ['gauge-chart.tsx', 'gauge-chart.css'],
  api: [
    {
      name: 'GaugeChart',
      extends: 'div',
      props: [
        { name: 'value', type: 'number', required: true, description: 'Valor actual del medidor.' },
        { name: 'min', type: 'number', default: '0', description: 'Valor mínimo (admite negativos, debe ser < max).' },
        { name: 'max', type: 'number', default: '100', description: 'Valor máximo (debe ser > min).' },
        { name: 'label', type: 'string', default: "'RENDIMIENTO'", description: 'Etiqueta descriptiva.' },
        { name: 'unit', type: 'string', default: "'%'", description: 'Unidad mostrada junto al valor.' },
        { name: 'segments', type: 'number', default: '16', description: 'Cantidad de bloques del arco (>= 2).' },
        { name: 'ranges', type: 'readonly GaugeRange[]', description: 'Zonas visuales { upTo, color, label? }.' },
        { name: 'tone', type: "'auto' | 'primary' | 'accent' | 'warning' | 'danger'", default: "'auto'", description: 'Tono cuando no se definen ranges.' },
        { name: 'onInvalid', type: '(reason: string) => void', description: 'Notifica rangos o valores inválidos (NaN, Infinity, min >= max).' },
      ],
    },
  ],
  playground: {
    component: 'GaugeChart',
    controls: {
      value: { type: 'number', min: -20, max: 120, step: 5 },
      min: { type: 'number', min: -50, max: 40, step: 10 },
      max: { type: 'number', min: 50, max: 200, step: 10 },
      label: { type: 'text' },
      unit: { type: 'text' },
      segments: { type: 'number', min: 8, max: 24, step: 2 },
      tone: { type: 'select', options: ['auto', 'primary', 'accent', 'warning', 'danger'] },
    },
    defaults: {
      value: 82,
      min: 0,
      max: 100,
      label: 'LIGHTHOUSE',
      unit: '%',
      segments: 16,
      tone: 'auto',
    },
  },
  examples: [
    { name: 'basic', title: 'Medidor de métricas en vivo' },
    { name: 'advanced', title: 'Escala negativa y zonas personalizadas' },
  ],
  a11y: [
    'Expone role="meter" con aria-valuemin, aria-valuemax, aria-valuenow y aria-valuetext descriptivo (incluyendo avisos fuera de rango).',
    'Cuando recibe min >= max o NaN/Infinity, renderiza un aviso role="alert" explícito en lugar de ocultar el error.',
  ],
  keywords: ['gauge', 'meter', 'speedometer', 'kpi', 'chart'],
});
