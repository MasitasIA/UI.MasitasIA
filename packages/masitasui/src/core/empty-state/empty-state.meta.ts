import { defineItem } from '../../../meta';

export default defineItem({
  name: 'empty-state',
  title: 'EmptyState',
  category: 'core',
  description:
    'Bloque de estado vacío con marco pixelado para listas sin resultados, bandejas vacías o estados iniciales con acciones claras.',
  files: ['empty-state.tsx', 'empty-state.css'],
  api: [
    {
      name: 'EmptyState',
      extends: 'div',
      props: [
        { name: 'title', type: 'ReactNode', required: true, description: 'Título principal del estado vacío.' },
        { name: 'description', type: 'ReactNode', description: 'Texto explicativo o sugerencia.' },
        { name: 'icon', type: 'ReactNode', description: 'Icono o ilustración pixel art.' },
        { name: 'action', type: 'ReactNode', description: 'Botón o acción primaria.' },
        { name: 'secondaryAction', type: 'ReactNode', description: 'Acción secundaria opcional.' },
        { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", description: 'Espaciado interno.' },
        { name: 'tone', type: "'neutral' | 'primary' | 'info'", default: "'neutral'", description: 'Tono visual del icono.' },
        { name: 'dashed', type: 'boolean', default: 'true', description: 'Usa borde pixelado discontinuo.' },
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
    component: 'EmptyState',
    controls: {
      title: { type: 'text' },
      description: { type: 'text' },
      size: { type: 'select', options: ['sm', 'md', 'lg'] },
      tone: { type: 'select', options: ['neutral', 'primary', 'info'] },
      dashed: { type: 'boolean' },
    },
    defaults: {
      title: 'Sin partidas guardadas',
      description: 'Creá tu primera partida para empezar a registrar progreso y estadísticas.',
      size: 'md',
      tone: 'primary',
      dashed: true,
    },
  },
  examples: [{ name: 'basic', title: 'Estado vacío con acciones' }],
  a11y: [
    "Estructura el título y la descripción con jerarquía clara para explicar por qué no hay datos y cómo continuar.",
    "Las ilustraciones decorativas se aíslan de lectores de pantalla mientras las acciones primarias reciben foco directo.",
  ],
  keywords: ['empty', 'placeholder', 'no-data', 'zero-state'],
});
