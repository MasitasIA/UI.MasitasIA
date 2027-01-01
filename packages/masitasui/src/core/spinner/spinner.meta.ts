import { defineItem } from '../../../meta';

export default defineItem({
  name: 'spinner',
  title: 'Spinner',
  category: 'core',
  description: 'Indicador de actividad de 4 bloques que rotan por pasos discretos con role="status".',
  files: ['spinner.tsx', 'spinner.css'],
  api: [
    {
      name: 'Spinner',
      extends: 'span',
      props: [
        { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", description: 'Tamaño del indicador.' },
        { name: 'label', type: 'string', default: "'Cargando…'", description: 'Texto anunciado por tecnologías de asistencia.' },
      ],
    },
  ],
  playground: {
    component: 'Spinner',
    controls: {
      size: { type: 'select', options: ['sm', 'md', 'lg'] },
      label: { type: 'text' },
    },
    defaults: {
      size: 'md',
      label: 'Cargando…',
    },
  },
  examples: [{ name: 'basic', title: 'Tamaños de Spinner' }],
  a11y: [
    "Expone role=\"status\" con etiqueta oculta visualmente para anunciar cargas activas sin bloquear el foco.",
    "Reduce o sustituye el giro continuo cuando el sistema solicita prefers-reduced-motion.",
  ],
  keywords: ['loader', 'busy', 'progress'],
});
