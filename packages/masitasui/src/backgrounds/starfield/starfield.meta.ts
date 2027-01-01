import { defineItem } from '../../../meta';

export default defineItem({
  name: 'starfield',
  title: 'Starfield',
  category: 'backgrounds',
  description: 'Campo de estrellas parallax de 3 capas sobre <canvas> con pixeles nítidos, pausa fuera del viewport y modo estático con reduced-motion.',
  files: ['starfield.tsx', 'starfield.css'],
  api: [
    {
      name: 'Starfield',
      extends: 'div',
      props: [
        { name: 'density', type: 'number', default: '70', description: 'Cantidad de estrellas.' },
        { name: 'speed', type: 'number', default: '1', description: 'Multiplicador de velocidad.' },
        { name: 'pixelSize', type: 'number', default: '3', description: 'Tamaño base de cada estrella en px.' },
      ],
    },
  ],
  playground: {
    component: 'Starfield',
    childrenProp: 'children',
    controls: {
      density: { type: 'number', min: 20, max: 200, step: 10 },
      speed: { type: 'number', min: 0, max: 5, step: 0.5 },
      pixelSize: { type: 'number', min: 1, max: 6, step: 1 },
      children: { type: 'text' },
    },
    defaults: {
      density: 80,
      speed: 1,
      pixelSize: 3,
      children: 'SECTOR DULCE-09 · PARALLAX',
    },
  },
  examples: [{ name: 'basic', title: 'Banner espacial parallax' }],
  a11y: [
    "Pausa el movimiento estelar automáticamente cuando el usuario activa prefers-reduced-motion.",
    "El lienzo Canvas se marca con aria-hidden=\"true\" para omitir ruido visual en tecnologías asistivas.",
  ],
  keywords: ['space', 'canvas', 'parallax', 'stars'],
});
