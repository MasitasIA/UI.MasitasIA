import { defineItem } from '../../../meta';

export default defineItem({
  name: 'pixel-cursor-trail',
  title: 'PixelCursorTrail',
  category: 'cursor-effects',
  description:
    'Estela de píxeles pixel art en Canvas 2D que persigue al cursor con formas, paleta, gravedad y desvanecimiento personalizables (acotado al contenedor o global).',
  files: ['pixel-cursor-trail.tsx', 'pixel-cursor-trail.css'],
  api: [
    {
      name: 'PixelCursorTrail',
      extends: 'div',
      props: [
        { name: 'scope', type: "'container' | 'global'", default: "'container'", description: 'Acota la estela al contenedor o la proyecta sobre toda la ventana.' },
        { name: 'pixelSize', type: 'number', default: '6', description: 'Tamaño base de cada partícula en píxeles.' },
        { name: 'trailLength', type: 'number', default: '28', description: 'Cantidad máxima simultánea de partículas.' },
        { name: 'colors', type: 'readonly string[]', default: "['var(--ms-color-primary)', 'var(--ms-color-secondary)', 'var(--ms-color-accent)']", description: 'Paleta de colores CSS o tokens --ms-*.' },
        { name: 'shape', type: "'square' | 'plus' | 'diamond' | 'heart'", default: "'square'", description: 'Forma pixel art de cada partícula.' },
        { name: 'fadeSpeed', type: 'number', default: '0.04', description: 'Velocidad de desvanecimiento por fotograma.' },
        { name: 'spread', type: 'number', default: '1.2', description: 'Dispersión aleatoria al emitir cada píxel.' },
        { name: 'gravity', type: 'number', default: '0.06', description: 'Aceleración vertical de las partículas.' },
        { name: 'enableOnTouch', type: 'boolean', default: 'false', description: 'Habilita el efecto también en dispositivos táctiles.' },
        { name: 'disabled', type: 'boolean', default: 'false', description: 'Pausa y desactiva la estela.' },
      ],
    },
  ],
  playground: {
    component: 'PixelCursorTrail',
    controls: {
      shape: { type: 'select', options: ['square', 'plus', 'diamond', 'heart'] },
      pixelSize: { type: 'number', min: 3, max: 18, step: 1 },
      trailLength: { type: 'number', min: 8, max: 60, step: 2 },
      spread: { type: 'number', min: 0, max: 4, step: 0.2 },
      gravity: { type: 'number', min: -0.2, max: 0.3, step: 0.02 },
      disabled: { type: 'boolean' },
    },
    defaults: {
      shape: 'square',
      pixelSize: 6,
      trailLength: 28,
      spread: 1.2,
      gravity: 0.06,
      disabled: false,
    },
  },
  examples: [{ name: 'basic', title: 'Estela de píxeles interactiva' }],
  a11y: [
    'El canvas decorativo lleva aria-hidden="true" y pointer-events: none para no interferir con clics ni lectores de pantalla.',
    'Se desactiva automáticamente con prefers-reduced-motion: reduce y en pantallas táctiles (pointer: coarse) salvo enableOnTouch.',
  ],
  keywords: ['cursor', 'trail', 'estela', 'pixeles', 'mouse', 'canvas', 'particles'],
});
