import { defineItem } from '../../../meta';

export default defineItem({
  name: 'pixel-image-compare',
  title: 'PixelImageCompare',
  category: 'media',
  description:
    'Comparador interactivo Antes / Después de imágenes con divisor deslizable por puntero y teclado accesible (role="slider").',
  files: ['pixel-image-compare.tsx', 'pixel-image-compare.css'],
  api: [
    {
      name: 'PixelImageCompare',
      extends: 'div',
      props: [
        { name: 'beforeSrc', type: 'string', required: true, description: 'URL de la imagen izquierda (Antes).' },
        { name: 'afterSrc', type: 'string', required: true, description: 'URL de la imagen derecha (Después).' },
        { name: 'beforeLabel', type: 'string', default: "'ANTES'", description: 'Etiqueta de la imagen izquierda.' },
        { name: 'afterLabel', type: 'string', default: "'DESPUÉS'", description: 'Etiqueta de la imagen derecha.' },
        { name: 'defaultPosition', type: 'number', default: '50', description: 'Posición inicial del divisor (0–100).' },
        { name: 'aspectRatio', type: 'string', default: "'16/9'", description: 'Relación de aspecto del contenedor.' },
        { name: 'pixelated', type: 'boolean', default: 'false', description: 'Renderizado pixelado nítido.' },
        { name: 'corners', type: "'sharp' | 'pixel' | 'pixel-lg' | 'pixel-xl' | 'pill' | 'circle'", description: 'Geometría pixel art de las esquinas.' },
        { name: 'borderStyle', type: "'solid' | 'bevel' | 'double' | 'dashed' | 'none'", description: 'Estilo de contorno pixel art.' },
      ],
    },
  ],
  playground: {
    component: 'PixelImageCompare',
    controls: {
      beforeLabel: { type: 'text' },
      afterLabel: { type: 'text' },
      aspectRatio: { type: 'select', options: ['16/9', '4/3', '1/1'] },
      corners: { type: 'select', options: ['sharp', 'pixel', 'pixel-lg'] },
      pixelated: { type: 'boolean' },
    },
    defaults: {
      beforeLabel: 'DÍA',
      afterLabel: 'NOCHE',
      aspectRatio: '16/9',
      corners: 'pixel',
      pixelated: true,
    },
  },
  examples: [{ name: 'basic', title: 'Comparador Día / Noche pixel art' }],
  a11y: [
    'Expone role="slider" con aria-valuemin, aria-valuemax y aria-valuenow navegable con ArrowLeft, ArrowRight, Home y End.',
  ],
  keywords: ['compare', 'before', 'after', 'slider', 'image', 'diff'],
});
