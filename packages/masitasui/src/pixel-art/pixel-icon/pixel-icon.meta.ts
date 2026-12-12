import { defineItem } from '../../../meta';

export default defineItem({
  name: 'pixel-icon',
  title: 'PixelIcon',
  category: 'pixel-art',
  description:
    'Iconos pixel art generados como SVG inline nítido desde matrices de texto, con 32 iconos incluidos y fábrica createPixelIcon().',
  files: ['pixel-icon.tsx', 'pixel-icon.css'],
  api: [
    {
      name: 'PixelIcon',
      extends: 'svg',
      props: [
        {
          name: 'name',
          type: 'PixelIconName',
          default: "'sparkles'",
          description: 'Nombre de uno de los 32 iconos integrados.',
        },
        {
          name: 'matrix',
          type: 'PixelMatrix',
          description: 'Matriz propia de pixeles que reemplaza al icono por nombre.',
        },
        {
          name: 'size',
          type: 'number | string',
          default: '18',
          description: 'Ancho y alto del icono en px o unidad CSS.',
        },
        {
          name: 'label',
          type: 'string',
          description: 'Etiqueta accesible; si se omite el icono usa aria-hidden="true".',
        },
      ],
    },
  ],
  playground: {
    component: 'PixelIcon',
    controls: {
      name: {
        type: 'select',
        options: [
          'sparkles',
          'heart',
          'star',
          'check',
          'close',
          'search',
          'sun',
          'moon',
          'terminal',
          'settings',
          'warning',
        ],
      },
      size: { type: 'number', min: 12, max: 64, step: 2 },
    },
    defaults: {
      name: 'sparkles',
      size: 28,
    },
  },
  examples: [
    { name: 'basic', title: 'Catálogo de iconos integrados' },
    { name: 'custom', title: 'Icono propio con createPixelIcon()' },
  ],
  a11y: [
    'Sin prop label se marca aria-hidden="true" para no ensuciar lectores de pantalla dentro de botones con texto.',
    'Con prop label expone role="img" y aria-label.',
  ],
  keywords: ['icon', 'svg', 'pixel', 'sprite', 'glyph'],
});
