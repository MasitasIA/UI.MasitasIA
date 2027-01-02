import { defineItem } from '../../../meta';

export default defineItem({
  name: 'pixel-gallery',
  title: 'PixelGallery',
  category: 'media',
  description:
    'Galería de imágenes responsive con grilla auto-adaptable y lightbox nativo <dialog> navegable por teclado (flechas y Escape).',
  files: ['pixel-gallery.tsx', 'pixel-gallery.css'],
  api: [
    {
      name: 'PixelGallery',
      extends: 'div',
      props: [
        { name: 'items', type: 'readonly PixelGalleryItem[]', required: true, description: 'Lista de imágenes con id, src, alt y caption opcional.' },
        { name: 'columns', type: '2 | 3 | 4', default: '3', description: 'Número máximo de columnas en escritorio.' },
        { name: 'aspectRatio', type: 'string', default: "'4/3'", description: 'Relación de aspecto de las miniaturas.' },
        { name: 'pixelated', type: 'boolean', default: 'false', description: 'Renderizado pixelado nítido.' },
        { name: 'corners', type: "'sharp' | 'pixel' | 'pixel-lg' | 'pixel-xl' | 'pill' | 'circle'", description: 'Geometría pixel art de las esquinas.' },
        { name: 'borderStyle', type: "'solid' | 'bevel' | 'double' | 'dashed' | 'none'", description: 'Estilo de contorno pixel art.' },
      ],
    },
  ],
  playground: {
    component: 'PixelGallery',
    controls: {
      columns: { type: 'select', options: ['2', '3', '4'] },
      aspectRatio: { type: 'select', options: ['4/3', '16/9', '1/1'] },
      corners: { type: 'select', options: ['sharp', 'pixel', 'pixel-lg'] },
      pixelated: { type: 'boolean' },
    },
    defaults: {
      columns: '3',
      aspectRatio: '4/3',
      corners: 'pixel',
      pixelated: true,
    },
  },
  examples: [{ name: 'basic', title: 'Galería interactiva con lightbox' }],
  a11y: [
    'Cada miniatura es un <button> con aria-label descriptivo y contador.',
    'El lightbox usa <dialog>.showModal() con navegación por ArrowLeft, ArrowRight y cierre por Escape.',
  ],
  keywords: ['gallery', 'lightbox', 'images', 'grid', 'photos', 'media'],
});
