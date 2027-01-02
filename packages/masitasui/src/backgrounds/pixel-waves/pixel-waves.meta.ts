import { defineItem } from '../../../meta';

export default defineItem({
  name: 'pixel-waves',
  title: 'PixelWaves',
  category: 'backgrounds',
  description:
    'Fondo animado en Canvas 2D con capas de ondas escalonadas estilo parallax 8-bit/16-bit, adaptable a modo claro y oscuro.',
  files: ['pixel-waves.tsx', 'pixel-waves.css'],
  api: [
    {
      name: 'PixelWaves',
      extends: 'div',
      props: [
        { name: 'layers', type: 'number', default: '3', description: 'Cantidad de capas de ondas (1 a 4).' },
        { name: 'pixelSize', type: 'number', default: '6', description: 'Tamaño del paso pixel art en px.' },
        { name: 'speed', type: 'number', default: '0.8', description: 'Velocidad de movimiento horizontal.' },
        { name: 'amplitude', type: 'number', default: '18', description: 'Amplitud vertical de las ondas en px.' },
        { name: 'colors', type: 'readonly string[]', default: '4 tokens subtle', description: 'Colores por capa (admite tokens --ms-*).' },
      ],
    },
  ],
  playground: {
    component: 'PixelWaves',
    controls: {
      layers: { type: 'number', min: 1, max: 4, step: 1 },
      pixelSize: { type: 'number', min: 4, max: 14, step: 2 },
      speed: { type: 'number', min: 0, max: 3, step: 0.2 },
      amplitude: { type: 'number', min: 6, max: 40, step: 2 },
    },
    defaults: {
      layers: 3,
      pixelSize: 6,
      speed: 0.8,
      amplitude: 18,
    },
  },
  examples: [{ name: 'basic', title: 'Ondas escalonadas parallax' }],
  a11y: [
    'Canvas decorativo con aria-hidden="true" y pointer-events: none.',
    'Pausa el bucle de animación fuera del viewport (IntersectionObserver) y se renderiza estático con prefers-reduced-motion: reduce.',
  ],
  keywords: ['background', 'waves', 'parallax', 'ondas', 'canvas', 'retro'],
});
