import { defineItem } from '../../../meta';

export default defineItem({
  name: 'pixel-cursor-magnet',
  title: 'PixelCursorMagnet',
  category: 'cursor-effects',
  description:
    'Contenedor magnético que atrae suavemente botones, tarjetas o badges hacia el cursor con cuantización escalonada pixel art.',
  files: ['pixel-cursor-magnet.tsx', 'pixel-cursor-magnet.css'],
  api: [
    {
      name: 'PixelCursorMagnet',
      extends: 'div',
      props: [
        { name: 'strength', type: 'number', default: '0.35', description: 'Fuerza de atracción hacia el puntero.' },
        { name: 'maxOffset', type: 'number', default: '18', description: 'Desplazamiento máximo en píxeles.' },
        { name: 'stepped', type: 'boolean', default: 'true', description: 'Cuantiza el movimiento en pasos pixel art discretos.' },
        { name: 'stepSize', type: 'number', default: '2', description: 'Tamaño del paso en px cuando stepped es true.' },
        { name: 'enableOnTouch', type: 'boolean', default: 'false', description: 'Habilita la atracción en eventos táctiles.' },
        { name: 'disabled', type: 'boolean', default: 'false', description: 'Desactiva el efecto magnético.' },
      ],
    },
  ],
  playground: {
    component: 'PixelCursorMagnet',
    controls: {
      strength: { type: 'number', min: 0.1, max: 0.8, step: 0.05 },
      maxOffset: { type: 'number', min: 4, max: 32, step: 2 },
      stepped: { type: 'boolean' },
      stepSize: { type: 'number', min: 1, max: 6, step: 1 },
      disabled: { type: 'boolean' },
    },
    defaults: {
      strength: 0.35,
      maxOffset: 18,
      stepped: true,
      stepSize: 2,
      disabled: false,
    },
  },
  examples: [{ name: 'basic', title: 'Botones magnéticos pixel art' }],
  a11y: [
    'No altera el foco de teclado ni la semántica del elemento hijo.',
    'Desactiva automáticamente transformaciones ante prefers-reduced-motion: reduce.',
  ],
  keywords: ['cursor', 'magnet', 'magnetic', 'iman', 'button', 'hover'],
});
