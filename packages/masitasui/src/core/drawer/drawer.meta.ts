import { defineItem } from '../../../meta';

export default defineItem({
  name: 'drawer',
  title: 'Drawer',
  category: 'core',
  description:
    'Panel lateral o inferior deslizable construido sobre <dialog>.showModal() con top-layer, foco contenido y cierre por Escape o backdrop.',
  files: ['drawer.tsx', 'drawer.css'],
  api: [
    {
      name: 'Drawer',
      extends: 'dialog',
      props: [
        { name: 'open', type: 'boolean', required: true, description: 'Controla si el panel está abierto.' },
        { name: 'onClose', type: '() => void', required: true, description: 'Callback ejecutado al cerrar.' },
        { name: 'side', type: "'left' | 'right' | 'top' | 'bottom'", default: "'right'", description: 'Borde de despliegue.' },
        { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", description: 'Ancho o alto del panel.' },
        { name: 'title', type: 'ReactNode', description: 'Título enlazado con aria-labelledby.' },
        { name: 'description', type: 'ReactNode', description: 'Descripción opcional enlazada con aria-describedby.' },
        { name: 'footer', type: 'ReactNode', description: 'Pie fijo para acciones.' },
        { name: 'closeOnBackdrop', type: 'boolean', default: 'true', description: 'Permite cerrar pulsando fuera.' },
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
  examples: [{ name: 'basic', title: 'Panel lateral interactivo' }],
  a11y: [
    'Utiliza <dialog>.showModal() nativo: vuelve inerte el resto de la página, atrapa el foco y lo devuelve al elemento invocador al cerrar.',
    'Contiene el scroll dentro del panel con overscroll-behavior: contain.',
  ],
  keywords: ['sheet', 'slideover', 'sidebar', 'panel', 'overlay'],
});
