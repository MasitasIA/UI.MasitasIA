import { defineItem } from '../../../meta';

export default defineItem({
  name: 'alert',
  title: 'Alert',
  category: 'core',
  description: 'Aviso contextual en bloque con cuatro niveles semánticos, icono automático y botón opcional de cierre.',
  files: ['alert.tsx', 'alert.css'],
  api: [
    {
      name: 'Alert',
      extends: 'div',
      props: [
        { name: 'tone', type: "'info' | 'success' | 'warning' | 'danger'", default: "'info'", description: 'Severidad del aviso.' },
        { name: 'title', type: 'ReactNode', description: 'Encabezado en fuente pixel.' },
        { name: 'onDismiss', type: '() => void', description: 'Muestra botón de cierre accesible.' },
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
    component: 'Alert',
    childrenProp: 'children',
    controls: {
      tone: { type: 'select', options: ['info', 'success', 'warning', 'danger'] },
      title: { type: 'text' },
      children: { type: 'text' },
    },
    defaults: {
      tone: 'info',
      title: 'Punto de control guardado',
      children: 'Tu configuración local se sincronizó con masitas.json.',
    },
  },
  examples: [{ name: 'basic', title: 'Cuatro niveles de severidad' }],
  a11y: [
    "Usa role=\"alert\" para tonos críticos (danger/warning) y role=\"status\" para avisos informativos.",
    "El botón opcional de cierre incluye aria-label descriptivo y anillo focus-visible de alto contraste.",
  ],
  keywords: ['callout', 'banner', 'notice', 'feedback'],
});
