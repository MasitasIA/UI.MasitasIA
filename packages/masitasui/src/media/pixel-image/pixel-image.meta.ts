import { defineItem } from '../../../meta';

export default defineItem({
  name: 'pixel-image',
  title: 'PixelImage',
  category: 'media',
  description:
    'Contenedor responsive de imágenes con relación de aspecto fija (cero CLS), soporte LCP priority, modo pixelated, fallback automático, caption y lightbox nativo.',
  files: ['pixel-image.tsx', 'pixel-image.css'],
  api: [
    {
      name: 'PixelImage',
      extends: 'img',
      props: [
        { name: 'src', type: 'string', description: 'URL o data URI de la imagen.' },
        { name: 'alt', type: 'string', default: "''", description: 'Texto alternativo accesible.' },
        { name: 'aspectRatio', type: 'string', default: "'16/9'", description: 'Relación de aspecto para reservar espacio y evitar CLS.' },
        { name: 'fit', type: "'cover' | 'contain' | 'fill'", default: "'cover'", description: 'Modo de ajuste object-fit.' },
        { name: 'pixelated', type: 'boolean', default: 'false', description: 'Aplica image-rendering: pixelated para sprites nítidos.' },
        { name: 'priority', type: 'boolean', default: 'false', description: 'Eleva prioridad LCP (fetchPriority="high" y loading="eager").' },
        { name: 'caption', type: 'ReactNode', description: 'Pie de foto semántico en <figcaption>.' },
        { name: 'fallback', type: 'ReactNode', description: 'Contenido alternativo si la imagen falla.' },
        { name: 'zoomable', type: 'boolean', default: 'false', description: 'Habilita lightbox nativo con <dialog>.showModal().' },
        { name: 'corners', type: "'sharp' | 'pixel' | 'pixel-lg' | 'pixel-xl' | 'pill' | 'circle'", description: 'Geometría pixel art de las esquinas.' },
        { name: 'borderStyle', type: "'solid' | 'bevel' | 'double' | 'dashed' | 'none'", description: 'Estilo de contorno pixel art.' },
      ],
    },
  ],
  playground: {
    component: 'PixelImage',
    controls: {
      aspectRatio: { type: 'select', options: ['16/9', '4/3', '1/1', '21/9'] },
      fit: { type: 'select', options: ['cover', 'contain', 'fill'] },
      corners: { type: 'select', options: ['sharp', 'pixel', 'pixel-lg', 'pixel-xl'] },
      borderStyle: { type: 'select', options: ['solid', 'bevel', 'double', 'dashed'] },
      pixelated: { type: 'boolean' },
      zoomable: { type: 'boolean' },
    },
    defaults: {
      aspectRatio: '16/9',
      fit: 'cover',
      corners: 'pixel',
      borderStyle: 'solid',
      pixelated: true,
      zoomable: true,
    },
  },
  examples: [{ name: 'basic', title: 'Imagen pixel art con lightbox y caption' }],
  a11y: [
    'Usa <figure>/<figcaption> semánticos y exige alt accesible.',
    'El lightbox emplea <dialog>.showModal() con cierre por Escape y botón etiquetado.',
  ],
  keywords: ['image', 'img', 'media', 'lightbox', 'zoom', 'aspect-ratio', 'lcp'],
});
