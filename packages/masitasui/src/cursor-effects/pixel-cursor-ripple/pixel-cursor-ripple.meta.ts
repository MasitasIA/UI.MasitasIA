import { defineItem } from '../../../meta';

export default defineItem({
  name: 'pixel-cursor-ripple',
  title: 'PixelCursorRipple',
  category: 'cursor-effects',
  description:
    'Ondas circulares escalonadas pixel art en Canvas 2D que se expanden desde el cursor al moverlo o hacer clic.',
  files: ['pixel-cursor-ripple.tsx', 'pixel-cursor-ripple.css'],
  api: [
    {
      name: 'PixelCursorRipple',
      extends: 'div',
      props: [
        { name: 'scope', type: "'container' | 'global'", default: "'container'", description: 'Alcance local al contenedor o global.' },
        { name: 'trigger', type: "'click' | 'move' | 'both'", default: "'both'", description: 'Evento que dispara las ondas.' },
        { name: 'maxRadius', type: 'number', default: '72', description: 'Radio máximo de expansión en px.' },
        { name: 'pixelSize', type: 'number', default: '4', description: 'Grosor de cada bloque pixelado.' },
        { name: 'color', type: 'string', default: "'var(--ms-color-accent)'", description: 'Color CSS o token --ms-*.' },
        { name: 'speed', type: 'number', default: '2.4', description: 'Velocidad de expansión por fotograma.' },
        { name: 'rings', type: 'number', default: '2', description: 'Cantidad de anillos concéntricos al hacer clic (1–3).' },
        { name: 'enableOnTouch', type: 'boolean', default: 'false', description: 'Habilita el efecto en pantallas táctiles.' },
        { name: 'disabled', type: 'boolean', default: 'false', description: 'Desactiva el efecto.' },
      ],
    },
  ],
  playground: {
    component: 'PixelCursorRipple',
    controls: {
      trigger: { type: 'select', options: ['both', 'click', 'move'] },
      maxRadius: { type: 'number', min: 32, max: 160, step: 8 },
      pixelSize: { type: 'number', min: 2, max: 10, step: 1 },
      speed: { type: 'number', min: 1, max: 6, step: 0.4 },
      rings: { type: 'number', min: 1, max: 3, step: 1 },
      disabled: { type: 'boolean' },
    },
    defaults: {
      trigger: 'both',
      maxRadius: 72,
      pixelSize: 4,
      speed: 2.4,
      rings: 2,
      disabled: false,
    },
  },
  examples: [{ name: 'basic', title: 'Ondas pixeladas al mover o hacer clic' }],
  a11y: [
    'Canvas decorativo con aria-hidden="true" y pointer-events: none.',
    'Respeta prefers-reduced-motion: reduce y se desactiva por defecto en dispositivos táctiles.',
  ],
  keywords: ['cursor', 'ripple', 'ondas', 'click', 'move', 'canvas'],
});
