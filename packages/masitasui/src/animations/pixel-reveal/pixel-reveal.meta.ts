import { defineItem } from '../../../meta';

export default defineItem({
  name: 'pixel-reveal',
  title: 'PixelReveal',
  category: 'animations',
  description: 'Aparición por pasos discretos al entrar en el viewport mediante IntersectionObserver.',
  files: ['pixel-reveal.tsx', 'pixel-reveal.css'],
  api: [
    {
      name: 'PixelReveal',
      extends: 'div',
      props: [
        { name: 'direction', type: "'up' | 'down' | 'left' | 'right'", default: "'up'", description: 'Dirección de entrada.' },
        { name: 'delay', type: 'number', default: '0', description: 'Retardo en ms para secuencias escalonadas.' },
      ],
    },
  ],
  playground: {
    component: 'PixelReveal',
    childrenProp: 'children',
    controls: {
      direction: { type: 'select', options: ['up', 'down', 'left', 'right'] },
      delay: { type: 'number', min: 0, max: 1000, step: 50 },
      children: { type: 'text' },
    },
    defaults: {
      direction: 'up',
      delay: 0,
      children: 'Bloque revelado por pasos discretos',
    },
  },
  examples: [{ name: 'basic', title: 'Entrada escalonada de tres tarjetas' }],
  keywords: ['scroll', 'entrance', 'reveal'],
});
