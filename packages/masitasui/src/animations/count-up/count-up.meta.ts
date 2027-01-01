import { defineItem } from '../../../meta';

export default defineItem({
  name: 'count-up',
  title: 'CountUp',
  category: 'animations',
  description: 'Contador numérico escalonado estilo marcador arcade para KPIs y puntuaciones.',
  files: ['count-up.tsx', 'count-up.css'],
  api: [
    {
      name: 'CountUp',
      extends: 'span',
      props: [
        { name: 'to', type: 'number', required: true, description: 'Valor final.' },
        { name: 'from', type: 'number', default: '0', description: 'Valor inicial.' },
        { name: 'duration', type: 'number', default: '900', description: 'Duración total en ms.' },
        { name: 'steps', type: 'number', default: '12', description: 'Cantidad de saltos discretos.' },
        { name: 'prefix', type: 'string', description: 'Texto previo (p. ej. "$").' },
        { name: 'suffix', type: 'string', description: 'Texto posterior (p. ej. "+").' },
      ],
    },
  ],
  playground: {
    component: 'CountUp',
    controls: {
      from: { type: 'number', min: 0, max: 500, step: 10 },
      to: { type: 'number', min: 100, max: 99999, step: 250 },
      duration: { type: 'number', min: 200, max: 3000, step: 100 },
      steps: { type: 'number', min: 3, max: 30, step: 1 },
      prefix: { type: 'text' },
      suffix: { type: 'text' },
    },
    defaults: {
      from: 0,
      to: 12500,
      duration: 900,
      steps: 12,
      prefix: '',
      suffix: ' PTS',
    },
  },
  examples: [{ name: 'basic', title: 'Marcador de puntuación' }],
  a11y: [
    "Respeta prefers-reduced-motion mostrando el número final inmediatamente sin animación intermedia.",
    "Mantiene el valor formateado accesible sin inundar regiones aria-live en cada fotograma.",
  ],
  keywords: ['counter', 'score', 'number', 'kpi'],
});
