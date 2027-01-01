import { defineItem } from '../../../meta';

export default defineItem({
  name: 'health-bar',
  title: 'HealthBar',
  category: 'pixel-art',
  description: 'Medidor discreto de corazones o bloques con role="meter" para cuotas, vidas o niveles.',
  files: ['health-bar.tsx', 'health-bar.css'],
  api: [
    {
      name: 'HealthBar',
      extends: 'div',
      props: [
        { name: 'value', type: 'number', required: true, description: 'Unidades activas.' },
        { name: 'max', type: 'number', default: '5', description: 'Unidades totales (1..20).' },
        { name: 'variant', type: "'hearts' | 'segments'", default: "'hearts'", description: 'Representación visual.' },
      ],
    },
  ],
  playground: {
    component: 'HealthBar',
    controls: {
      value: { type: 'number', min: 0, max: 10 },
      max: { type: 'number', min: 3, max: 10 },
      variant: { type: 'select', options: ['hearts', 'segments'] },
    },
    defaults: {
      value: 4,
      max: 5,
      variant: 'hearts',
    },
  },
  examples: [{ name: 'basic', title: 'Corazones y segmentos de energía' }],
  a11y: [
    "Expone role=\"meter\" / role=\"progressbar\" con valores numéricos actuales y máximos legibles por tecnologías asistivas.",
    "Muestra relación numérica opcional (HP actual / máximo) para no depender únicamente del color de la barra.",
  ],
  keywords: ['hp', 'lives', 'meter', 'quota'],
});
