import { defineItem } from '../../../meta';

export default defineItem({
  name: 'avatar',
  title: 'Avatar',
  category: 'core',
  description: 'Identificador cuadrado de usuario con iniciales y color deterministas, respaldo automático e indicador de estado.',
  files: ['avatar.tsx', 'avatar.css'],
  api: [
    {
      name: 'Avatar',
      extends: 'span',
      props: [
        { name: 'name', type: 'string', required: true, description: 'Nombre del usuario para iniciales y aria-label.' },
        { name: 'src', type: 'string', description: 'URL de imagen opcional con fallback a iniciales.' },
        { name: 'size', type: "'sm' | 'md' | 'lg' | 'xl'", default: "'md'", description: 'Tamaño del marco.' },
        { name: 'status', type: "'online' | 'busy' | 'away' | 'offline'", description: 'Indicador de presencia.' },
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
    component: 'Avatar',
    controls: {
      name: { type: 'text' },
      size: { type: 'select', options: ['sm', 'md', 'lg', 'xl'] },
      status: { type: 'select', options: ['online', 'busy', 'away', 'offline'] },
    },
    defaults: {
      name: 'MasitasIA',
      size: 'lg',
      status: 'online',
    },
  },
  examples: [{ name: 'basic', title: 'Tamaños y estados' }],
  a11y: [
    "Expone texto alternativo en la imagen o etiqueta accesible sobre las iniciales/fallback pixel art.",
    "El indicador de estado visual debe acompañarse de texto o aria-label si comunica disponibilidad real.",
  ],
  keywords: ['user', 'profile', 'initials'],
});
