import { defineItem } from '../../../meta';

export default defineItem({
  name: 'pixel-cursor-follower',
  title: 'PixelCursorFollower',
  category: 'cursor-effects',
  description:
    'Indicador pixel art con inercia configurable que persigue al cursor y reacciona automáticamente al pasar sobre botones o enlaces.',
  files: ['pixel-cursor-follower.tsx', 'pixel-cursor-follower.css'],
  api: [
    {
      name: 'PixelCursorFollower',
      extends: 'div',
      props: [
        { name: 'scope', type: "'container' | 'global'", default: "'container'", description: 'Alcance local al contenedor o global sobre la ventana.' },
        { name: 'variant', type: "'ring' | 'crosshair' | 'sprite' | 'dot'", default: "'ring'", description: 'Forma pixel art del indicador.' },
        { name: 'size', type: 'number', default: '24', description: 'Tamaño del indicador en px.' },
        { name: 'lag', type: 'number', default: '0.18', description: 'Suavizado de persecución (0.04 lento a 1 inmediato).' },
        { name: 'color', type: 'string', default: "'var(--ms-color-primary)'", description: 'Color CSS o token --ms-*.' },
        { name: 'hoverScale', type: 'number', default: '1.35', description: 'Escala al pasar sobre elementos interactivos.' },
        { name: 'hideNativeCursor', type: 'boolean', default: 'false', description: 'Oculta el cursor nativo dentro del alcance.' },
        { name: 'enableOnTouch', type: 'boolean', default: 'false', description: 'Habilita el indicador en pantallas táctiles.' },
        { name: 'disabled', type: 'boolean', default: 'false', description: 'Desactiva el seguidor.' },
      ],
    },
  ],
  playground: {
    component: 'PixelCursorFollower',
    controls: {
      variant: { type: 'select', options: ['ring', 'crosshair', 'sprite', 'dot'] },
      size: { type: 'number', min: 14, max: 48, step: 2 },
      lag: { type: 'number', min: 0.05, max: 1, step: 0.05 },
      hoverScale: { type: 'number', min: 1, max: 2, step: 0.1 },
      hideNativeCursor: { type: 'boolean' },
      disabled: { type: 'boolean' },
    },
    defaults: {
      variant: 'ring',
      size: 24,
      lag: 0.18,
      hoverScale: 1.35,
      hideNativeCursor: false,
      disabled: false,
    },
  },
  examples: [{ name: 'basic', title: 'Seguidor pixel art con reacción en hover' }],
  a11y: [
    'Mantiene el cursor nativo visible por defecto (hideNativeCursor=false) para no afectar la accesibilidad.',
    'Elemento decorativo con aria-hidden="true", pointer-events: none y desactivación automática en prefers-reduced-motion.',
  ],
  keywords: ['cursor', 'follower', 'crosshair', 'ring', 'puntero', 'hover'],
});
