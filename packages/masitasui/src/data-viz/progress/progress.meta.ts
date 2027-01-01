import { defineItem } from '../../../meta';

export default defineItem({
  name: 'progress',
  title: 'Progress',
  category: 'data-viz',
  description: 'Barra de progreso segmentada estilo 8-bit con role="progressbar", seis tonos y modo indeterminado.',
  files: ['progress.tsx', 'progress.css'],
  api: [
    {
      name: 'Progress',
      extends: 'div',
      props: [
        { name: 'value', type: 'number', default: '0', description: 'Valor actual.' },
        { name: 'max', type: 'number', default: '100', description: 'Valor máximo.' },
        { name: 'label', type: 'ReactNode', description: 'Etiqueta enlazada con aria-labelledby.' },
        { name: 'showValue', type: 'boolean', default: 'false', description: 'Muestra el porcentaje calculado.' },
        { name: 'segmented', type: 'boolean', default: 'true', description: 'Divide el relleno en bloques.' },
        { name: 'indeterminate', type: 'boolean', default: 'false', description: 'Modo sin porcentaje conocido.' },
      ],
    },
  ],
  playground: {
    component: 'Progress',
    controls: {
      value: { type: 'number', min: 0, max: 100, step: 5 },
      tone: { type: 'select', options: ['primary', 'secondary', 'accent', 'success', 'warning', 'danger'] },
      segmented: { type: 'boolean' },
      showValue: { type: 'boolean' },
    },
    defaults: {
      value: 70,
      tone: 'primary',
      segmented: true,
      showValue: true,
    },
  },
  examples: [{ name: 'basic', title: 'Barras segmentadas y continuas' }],
  a11y: [
    "Implementa role=\"progressbar\" con aria-valuenow, aria-valuemin, aria-valuemax y enlace opcional aria-labelledby.",
    "Omite aria-valuenow en modo indeterminate conforme a la especificación WAI-ARIA.",
  ],
  keywords: ['meter', 'bar', 'xp', 'loading'],
});
