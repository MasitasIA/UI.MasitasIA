import { defineItem } from '../../../meta';

export default defineItem({
  name: 'pixel-media-card',
  title: 'PixelMediaCard',
  category: 'media',
  description:
    'Tarjeta multimedia responsive para artículos, cursos, videos o productos con orientación vertical/horizontal, etiquetas, metadatos y acciones.',
  files: ['pixel-media-card.tsx', 'pixel-media-card.css'],
  api: [
    {
      name: 'PixelMediaCard',
      extends: 'article',
      props: [
        { name: 'media', type: 'ReactNode', required: true, description: 'Imagen, video o ilustración principal.' },
        { name: 'orientation', type: "'vertical' | 'horizontal'", default: "'vertical'", description: 'Disposición visual (colapsa automáticamente en pantallas angostas).' },
        { name: 'eyebrow', type: 'ReactNode', description: 'Categoría o sobre-título.' },
        { name: 'title', type: 'ReactNode', required: true, description: 'Título principal de la tarjeta.' },
        { name: 'description', type: 'ReactNode', description: 'Resumen descriptivo.' },
        { name: 'tags', type: 'ReactNode', description: 'Badges o etiquetas.' },
        { name: 'meta', type: 'ReactNode', description: 'Autor, fecha o tiempo de lectura.' },
        { name: 'actions', type: 'ReactNode', description: 'Botones o enlaces en el pie.' },
        { name: 'corners', type: "'sharp' | 'pixel' | 'pixel-lg' | 'pixel-xl' | 'pill' | 'circle'", description: 'Geometría pixel art de las esquinas.' },
        { name: 'borderStyle', type: "'solid' | 'bevel' | 'double' | 'dashed' | 'none'", description: 'Estilo de contorno pixel art.' },
      ],
    },
  ],
  playground: {
    component: 'PixelMediaCard',
    controls: {
      orientation: { type: 'select', options: ['vertical', 'horizontal'] },
      eyebrow: { type: 'text' },
      title: { type: 'text' },
      description: { type: 'text' },
      corners: { type: 'select', options: ['sharp', 'pixel', 'pixel-lg'] },
    },
    defaults: {
      orientation: 'horizontal',
      eyebrow: 'ARTÍCULO',
      title: 'Diseño Pixel Art en SaaS moderno',
      description: 'Cómo equilibrar estética retro con legibilidad y accesibilidad WCAG 2.2 AA.',
      corners: 'pixel',
    },
  },
  examples: [{ name: 'basic', title: 'Tarjeta editorial horizontal con media' }],
  a11y: [
    'Usa el elemento semántico <article> y encabezado <h3> para integrarse limpiamente en listados de contenido.',
  ],
  keywords: ['card', 'media', 'article', 'blog', 'content', 'product'],
});
