import { defineItem } from '../../../meta';

export default defineItem({
  name: 'pixel-quest-log',
  title: 'PixelQuestLog',
  category: 'pixel-art',
  description:
    'Registro de misiones y objetivos estilo RPG (también ideal para checklists de onboarding SaaS) con filtros por estado, progreso automático por misión, objetivos interactivos y recompensas.',
  files: ['pixel-quest-log.tsx', 'pixel-quest-log.css'],
  api: [
    {
      name: 'PixelQuestLog',
      extends: 'div',
      props: [
        { name: 'quests', type: 'readonly PixelQuest[]', required: true, description: 'Lista de misiones con estado y objetivos.' },
        { name: 'title', type: 'string', default: "'REGISTRO DE MISIONES'", description: 'Título del panel.' },
        { name: 'activeQuestId', type: 'string', description: 'Misión seleccionada (modo controlado).' },
        { name: 'defaultActiveQuestId', type: 'string', description: 'Misión seleccionada inicialmente.' },
        { name: 'onSelectQuest', type: '(quest: PixelQuest) => void', description: 'Se dispara al cambiar de misión.' },
        { name: 'onToggleObjective', type: '(questId: string, objectiveId: string, nextCompleted: boolean) => void', description: 'Permite marcar/desmarcar objetivos en misiones activas.' },
        { name: 'showFilters', type: 'boolean', default: 'true', description: 'Muestra filtros rápidos por estado.' },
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
  examples: [
    { name: 'basic', title: 'Registro de misiones RPG' },
    { name: 'advanced', title: 'Onboarding SaaS interactivo con objetivos marcables' },
  ],
  a11y: [
    'Expone progreso calculado con role="progressbar", aria-valuenow, aria-valuemin y aria-valuemax.',
    'Filtros, misiones y objetivos interactivos utilizan botones nativos con aria-pressed y foco visible claro.',
    'Respeta prefers-reduced-motion en las transiciones de barra de progreso.',
  ],
  keywords: ['quest', 'rpg', 'tasks', 'checklist', 'onboarding', 'missions', 'tracker'],
});
