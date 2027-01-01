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
  a11y: [
    "Desactiva el barrido de bloques cuando prefers-reduced-motion está activo y muestra el contenido directo.",
    "Marca la cuadrícula de transición con aria-hidden=\"true\" para no interferir con lectores de pantalla.",
  ],
  keywords: ['scroll', 'entrance', 'reveal'],
});
