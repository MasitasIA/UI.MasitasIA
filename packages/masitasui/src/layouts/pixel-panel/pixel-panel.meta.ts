import { defineItem } from '../../../meta';

export default defineItem({
  name: 'pixel-panel',
  title: 'PixelPanel',
  category: 'layouts',
  description: 'Superficie base de MasitasUI con sombras de bloque, opción de esquinas escalonadas (box-shadow) y remaches.',
  files: ['pixel-panel.tsx', 'pixel-panel.css'],
  api: [
    {
      name: 'PixelPanel',
      extends: 'div',
      props: [
        { name: 'tone', type: "'surface' | 'raised' | 'sunken' | 'primary' | 'secondary' | 'accent'", default: "'surface'", description: 'Tono de fondo y borde.' },
        { name: 'padding', type: "'none' | 'sm' | 'md' | 'lg'", default: "'md'", description: 'Relleno interior.' },
        { name: 'shadow', type: "'none' | 'sm' | 'md' | 'lg'", default: "'md'", description: 'Profundidad de sombra dura.' },
        { name: 'notched', type: 'boolean', default: 'false', description: 'Esquinas escalonadas mediante box-shadow multicapa.' },
        { name: 'rivets', type: 'boolean', default: 'false', description: 'Remaches pixelados en las cuatro esquinas.' },
        {
          name: 'corners',
          type: "'sharp' | 'pixel' | 'pixel-lg' | 'pixel-xl' | 'pill' | 'circle'",
          description: 'Geometría pixel art de las esquinas.',
        },
        {
          name: 'borderStyle',
          type: "'solid' | 'bevel' | 'double' | 'dashed' | 'none'",
          description: 'Acabado visual del borde (sólido, bisel 3D, doble RPG, discontinuo o sin borde).',
        },
      ],
    },
  ],
  playground: {
    component: 'PixelPanel',
    childrenProp: 'children',
    controls: {
      children: { type: 'text' },
      tone: { type: 'select', options: ['surface', 'raised', 'sunken', 'primary', 'secondary', 'accent'] },
      padding: { type: 'select', options: ['sm', 'md', 'lg'] },
      shadow: { type: 'select', options: ['none', 'sm', 'md', 'lg'] },
      notched: { type: 'boolean' },
      rivets: { type: 'boolean' },
    },
    defaults: {
      children: 'Superficie con geometría pixel art limpia para SaaS o consolas.',
      tone: 'surface',
      padding: 'md',
      shadow: 'md',
      notched: true,
      rivets: true,
    },
  },
  examples: [{ name: 'basic', title: 'Variantes de superficie' }],
  a11y: [
    "Proporciona contraste nítido entre borde, superficie y texto tanto en modo claro como oscuro.",
    "Sus esquinas escalonadas son decorativas y no recortan anillos focus-visible de controles hijos.",
  ],
  keywords: ['panel', 'surface', 'box', 'frame'],
});
