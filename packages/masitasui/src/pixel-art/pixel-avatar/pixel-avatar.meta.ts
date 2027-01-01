import { defineItem } from '../../../meta';

export default defineItem({
  name: 'pixel-avatar',
  title: 'PixelAvatar',
  category: 'pixel-art',
  description: 'Identicon simétrico 7×7 generado por código a partir de cualquier texto semilla, sin imágenes externas.',
  files: ['pixel-avatar.tsx', 'pixel-avatar.css'],
  api: [
    {
      name: 'PixelAvatar',
      extends: 'svg',
      props: [
        { name: 'seed', type: 'string', required: true, description: 'Texto que determina forma y paleta.' },
        { name: 'size', type: 'number', default: '44', description: 'Tamaño del marco en px.' },
        { name: 'label', type: 'string', description: 'Nombre accesible personalizado.' },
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
    component: 'PixelAvatar',
    controls: {
      seed: { type: 'text' },
      size: { type: 'number', min: 28, max: 96, step: 4 },
    },
    defaults: {
      seed: 'masitas-player-1',
      size: 56,
    },
  },
  examples: [{ name: 'basic', title: 'Galería determinista por semilla' }],
  a11y: [
    "Renderiza SVG determinista con role=\"img\" y aria-label configurable (u oculto si acompaña al nombre visible).",
    "Garantiza contraste distinguible entre figura y fondo en todas las semillas generadas.",
  ],
  keywords: ['identicon', 'generative', 'avatar', '8bit'],
});
