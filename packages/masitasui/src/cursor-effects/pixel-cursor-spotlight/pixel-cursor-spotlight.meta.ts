import { defineItem } from '../../../meta';

export default defineItem({
  name: 'pixel-cursor-spotlight',
  title: 'PixelCursorSpotlight',
  category: 'cursor-effects',
  description:
    'Foco de luz pixel art con tramado Bayer (dithered), grilla o radial escalonado que ilumina el área alrededor del cursor.',
  files: ['pixel-cursor-spotlight.tsx', 'pixel-cursor-spotlight.css'],
  api: [
    {
      name: 'PixelCursorSpotlight',
      extends: 'div',
      props: [
        { name: 'scope', type: "'container' | 'global'", default: "'container'", description: 'Alcance local al contenedor o global.' },
        { name: 'radius', type: 'number', default: '130', description: 'Radio del foco en píxeles.' },
        { name: 'pixelSize', type: 'number', default: '8', description: 'Tamaño de celda del tramado pixelado.' },
        { name: 'color', type: 'string', default: "'var(--ms-color-primary)'", description: 'Color CSS o token --ms-*.' },
        { name: 'opacity', type: 'number', default: '0.32', description: 'Opacidad máxima del halo (0.05 a 0.95).' },
        { name: 'pattern', type: "'dither' | 'grid' | 'radial'", default: "'dither'", description: 'Patrón visual del foco.' },
        { name: 'enableOnTouch', type: 'boolean', default: 'false', description: 'Habilita el efecto en dispositivos táctiles.' },
        { name: 'disabled', type: 'boolean', default: 'false', description: 'Desactiva el foco.' },
      ],
    },
  ],
  playground: {
    component: 'PixelCursorSpotlight',
    controls: {
      pattern: { type: 'select', options: ['dither', 'grid', 'radial'] },
      radius: { type: 'number', min: 50, max: 260, step: 10 },
      pixelSize: { type: 'number', min: 4, max: 20, step: 2 },
      opacity: { type: 'number', min: 0.1, max: 0.8, step: 0.05 },
      disabled: { type: 'boolean' },
    },
    defaults: {
      pattern: 'dither',
      radius: 130,
      pixelSize: 8,
      opacity: 0.32,
      disabled: false,
    },
  },
  examples: [{ name: 'basic', title: 'Foco Bayer dithered sobre tarjeta' }],
  a11y: [
    'Canvas puramente decorativo con aria-hidden="true" y pointer-events: none.',
    'Desactivado automáticamente con prefers-reduced-motion: reduce.',
  ],
  keywords: ['cursor', 'spotlight', 'dither', 'bayer', 'glow', 'foco', 'linterna'],
});
