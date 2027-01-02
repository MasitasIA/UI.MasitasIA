import { defineItem } from '../../../meta';

export default defineItem({
  name: 'pixel-float',
  title: 'PixelFloat',
  category: 'animations',
  description:
    'Animación de flotación escalonada estilo sprite clásico (steps) en eje vertical u horizontal con pausa opcional en hover.',
  files: ['pixel-float.tsx', 'pixel-float.css'],
  api: [
    {
      name: 'PixelFloat',
      extends: 'div',
      props: [
        { name: 'amplitude', type: 'number', default: '6', description: 'Amplitud de desplazamiento en px.' },
        { name: 'duration', type: 'number', default: '1.6', description: 'Duración del ciclo completo en segundos.' },
        { name: 'axis', type: "'y' | 'x'", default: "'y'", description: 'Eje de flotación.' },
        { name: 'pauseOnHover', type: 'boolean', default: 'true', description: 'Pausa la animación al pasar el cursor.' },
        { name: 'disabled', type: 'boolean', default: 'false', description: 'Desactiva la flotación.' },
      ],
    },
  ],
  playground: {
    component: 'PixelFloat',
    controls: {
      axis: { type: 'select', options: ['y', 'x'] },
      amplitude: { type: 'number', min: 2, max: 18, step: 2 },
      duration: { type: 'number', min: 0.6, max: 4, step: 0.2 },
      pauseOnHover: { type: 'boolean' },
      disabled: { type: 'boolean' },
    },
    defaults: {
      axis: 'y',
      amplitude: 6,
      duration: 1.6,
      pauseOnHover: true,
      disabled: false,
    },
  },
  examples: [{ name: 'basic', title: 'Flotación escalonada de ítems y badges' }],
  a11y: [
    'Se detiene automáticamente ante prefers-reduced-motion: reduce.',
    'Incluye pauseOnHover por defecto para facilitar la lectura o clic sobre elementos flotantes.',
  ],
  keywords: ['float', 'hover', 'bounce', 'sprite', 'steps', 'animation'],
});
