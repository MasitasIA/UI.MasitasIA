import { defineItem } from '../../../meta';

export default defineItem({
  name: 'pixel-grid-pattern',
  title: 'PixelGridPattern',
  category: 'backgrounds',
  description:
    'Fondo SVG programático con trama técnica pixel art (dots, grid, cross o isometric) y resplandor interactivo opcional que sigue al cursor.',
  files: ['pixel-grid-pattern.tsx', 'pixel-grid-pattern.css'],
  api: [
    {
      name: 'PixelGridPattern',
      extends: 'div',
      props: [
        { name: 'variant', type: "'dots' | 'grid' | 'cross' | 'isometric'", default: "'grid'", description: 'Patrón geométrico de la trama.' },
        { name: 'cellSize', type: 'number', default: '24', description: 'Tamaño de cada celda en px.' },
        { name: 'color', type: 'string', default: "'var(--ms-color-border-muted)'", description: 'Color CSS de las líneas o puntos.' },
        { name: 'opacity', type: 'number', default: '0.55', description: 'Opacidad de la trama (0.05 a 1).' },
        { name: 'interactive', type: 'boolean', default: 'true', description: 'Habilita iluminación sutil alrededor del cursor.' },
        { name: 'glowColor', type: 'string', default: "'var(--ms-color-primary)'", description: 'Color del resplandor interactivo.' },
      ],
    },
  ],
  playground: {
    component: 'PixelGridPattern',
    controls: {
      variant: { type: 'select', options: ['grid', 'dots', 'cross', 'isometric'] },
      cellSize: { type: 'number', min: 12, max: 48, step: 4 },
      opacity: { type: 'number', min: 0.1, max: 1, step: 0.1 },
      interactive: { type: 'boolean' },
    },
    defaults: {
      variant: 'grid',
      cellSize: 24,
      opacity: 0.55,
      interactive: true,
    },
  },
  examples: [{ name: 'basic', title: 'Trama técnica pixel art interactiva' }],
  a11y: [
    'El patrón SVG y la capa de resplandor son puramente decorativos (aria-hidden="true" y pointer-events: none).',
    'Desactiva el resplandor dinámico cuando prefers-reduced-motion: reduce está activo.',
  ],
  keywords: ['background', 'grid', 'pattern', 'dots', 'isometric', 'svg'],
});
