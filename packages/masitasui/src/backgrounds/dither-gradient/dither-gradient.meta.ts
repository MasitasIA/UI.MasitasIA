import { defineItem } from '../../../meta';

export default defineItem({
  name: 'dither-gradient',
  title: 'DitherGradient',
  category: 'backgrounds',
  description: 'Degradado con tramado ordenado Bayer 4×4 generado programáticamente en patrones SVG nítidos.',
  files: ['dither-gradient.tsx', 'dither-gradient.css'],
  api: [
    {
      name: 'DitherGradient',
      extends: 'div',
      props: [
        { name: 'fromColor', type: 'string', default: "'var(--ms-color-primary-subtle)'", description: 'Color superior.' },
        { name: 'toColor', type: 'string', default: "'var(--ms-color-secondary-subtle)'", description: 'Color inferior.' },
        { name: 'pixelSize', type: 'number', default: '4', description: 'Escala en px de la matriz 4×4.' },
      ],
    },
  ],
  playground: {
    component: 'DitherGradient',
    childrenProp: 'children',
    controls: {
      fromColor: { type: 'color' },
      toColor: { type: 'color' },
      pixelSize: { type: 'number', min: 2, max: 10, step: 1 },
      children: { type: 'text' },
    },
    defaults: {
      fromColor: '#ffdce2',
      toColor: '#f9d094',
      pixelSize: 4,
      children: 'TRAMADO BAYER 4×4',
    },
  },
  examples: [{ name: 'basic', title: 'Tramado Bayer 4×4 entre frutilla y dulce de leche' }],
  a11y: [
    "Patrón decorativo marcado como no interactivo para no alterar el orden de tabulación ni el árbol ARIA.",
    "Asegurá contraste WCAG AA (4.5:1) cuando coloques texto encima del degradado tramado.",
  ],
  keywords: ['bayer', 'dither', 'gradient', 'retro'],
});
