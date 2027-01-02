import { defineItem } from '../../../meta';

export default defineItem({
  name: 'pixel-prose',
  title: 'PixelProse',
  category: 'media',
  description:
    'Contenedor tipográfico editorial para artículos, blogs y documentación rica con encabezados Silkscreen, cuerpo Quicksand, citas, listas y código.',
  files: ['pixel-prose.tsx', 'pixel-prose.css'],
  api: [
    {
      name: 'PixelProse',
      extends: 'div',
      props: [
        { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", description: 'Tamaño base del texto editorial.' },
        { name: 'maxWidth', type: "'sm' | 'md' | 'lg' | 'full'", default: "'md'", description: 'Ancho máximo de lectura en caracteres (54ch / 68ch / 84ch / 100%).' },
      ],
    },
  ],
  playground: {
    component: 'PixelProse',
    controls: {
      size: { type: 'select', options: ['sm', 'md', 'lg'] },
      maxWidth: { type: 'select', options: ['sm', 'md', 'lg', 'full'] },
    },
    defaults: {
      size: 'md',
      maxWidth: 'md',
    },
  },
  examples: [{ name: 'basic', title: 'Artículo editorial con citas y código' }],
  a11y: [
    'Limita la medida de línea (68ch por defecto) y mantiene interlineado 1.7 para lectura confortable WCAG.',
  ],
  keywords: ['prose', 'typography', 'article', 'blog', 'markdown', 'content', 'editorial'],
});
