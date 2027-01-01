import { defineItem } from '../../../meta';

export default defineItem({
  name: 'pixel-background',
  title: 'PixelBackground',
  category: 'backgrounds',
  description: 'Fondo geométrico configurable en CSS puro (grilla, puntos cuadrados, damero o cruces) con máscara radial y desplazamiento opcional.',
  files: ['pixel-background.tsx', 'pixel-background.css'],
  api: [
    {
      name: 'PixelBackground',
      extends: 'div',
      props: [
        { name: 'variant', type: "'grid' | 'dots' | 'checker' | 'cross'", default: "'grid'", description: 'Patrón geométrico.' },
        { name: 'cellSize', type: 'number', default: '24', description: 'Escala de repetición en px.' },
        { name: 'fade', type: 'boolean', default: 'true', description: 'Viñeta radial suave hacia los bordes.' },
        { name: 'animated', type: 'boolean', default: 'false', description: 'Desplaza continuamente el patrón.' },
      ],
    },
  ],
  playground: {
    component: 'PixelBackground',
    childrenProp: 'children',
    controls: {
      variant: { type: 'select', options: ['grid', 'dots', 'checker', 'cross'] },
      cellSize: { type: 'number', min: 12, max: 48, step: 4 },
      fade: { type: 'boolean' },
      animated: { type: 'boolean' },
      children: { type: 'text' },
    },
    defaults: {
      variant: 'grid',
      cellSize: 24,
      fade: true,
      animated: true,
      children: 'Sección hero con textura geométrica pixelada.',
    },
  },
  examples: [{ name: 'basic', title: 'Cuatro texturas de fondo' }],
  a11y: [
    "Renderiza la trama de fondo como capa decorativa sin interceptar foco ni eventos de teclado.",
    "Conserva contraste suficiente con las superficies principales en temas claros y oscuros.",
  ],
  keywords: ['pattern', 'hero', 'grid', 'backdrop'],
});
