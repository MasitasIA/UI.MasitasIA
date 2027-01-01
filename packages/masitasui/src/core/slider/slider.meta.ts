import { defineItem } from '../../../meta';

export default defineItem({
  name: 'slider',
  title: 'Slider',
  category: 'core',
  description: 'Control deslizante numérico sobre <input type="range"> con pista de relleno y <output> sincronizado.',
  files: ['slider.tsx', 'slider.css'],
  api: [
    {
      name: 'Slider',
      extends: 'input',
      props: [
        { name: 'label', type: 'ReactNode', description: 'Etiqueta asociada al control.' },
        { name: 'min', type: 'number', default: '0', description: 'Valor mínimo.' },
        { name: 'max', type: 'number', default: '100', description: 'Valor máximo.' },
        { name: 'step', type: 'number', default: '1', description: 'Incremento por paso.' },
        { name: 'showValue', type: 'boolean', default: 'true', description: 'Muestra el valor actual en un <output>.' },
      ],
    },
  ],
  playground: {
    component: 'Slider',
    controls: {
      label: { type: 'text' },
      min: { type: 'number', min: 0, max: 50 },
      max: { type: 'number', min: 50, max: 200 },
      step: { type: 'number', min: 1, max: 25 },
      showValue: { type: 'boolean' },
    },
    defaults: {
      label: 'Volumen maestro',
      min: 0,
      max: 100,
      step: 5,
      showValue: true,
    },
  },
  examples: [{ name: 'basic', title: 'Control de volumen con pasos de 5%' }],
  a11y: [
    "Basado en <input type=\"range\"> nativo: soporta flechas, RePág/AvPág, Inicio y Fin sin JavaScript extra.",
    "Asegurate de proporcionar aria-label o asociarlo mediante FormField / <label htmlFor>.",
  ],
  keywords: ['range', 'volume', 'number'],
});
