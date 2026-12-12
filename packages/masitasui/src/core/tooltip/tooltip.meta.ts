import { defineItem } from '../../../meta';

export default defineItem({
  name: 'tooltip',
  title: 'Tooltip',
  category: 'core',
  description: 'Etiqueta flotante informativa activada por cursor o foco, posicionada con volteo automático en bordes del viewport.',
  files: ['tooltip.tsx', 'tooltip.css'],
  api: [
    {
      name: 'Tooltip',
      props: [
        { name: 'content', type: 'ReactNode', required: true, description: 'Texto breve del tooltip.' },
        { name: 'placement', type: "'top' | 'bottom' | 'left' | 'right'", default: "'top'", description: 'Posición preferida respecto al disparador.' },
        { name: 'delay', type: 'number', default: '140', description: 'Retardo de apertura en milisegundos.' },
      ],
    },
  ],
  playground: {
    component: 'Tooltip',
    controls: {
      content: { type: 'text' },
      placement: { type: 'select', options: ['top', 'bottom', 'left', 'right'] },
      delay: { type: 'number', min: 0, max: 600, step: 50 },
      disabled: { type: 'boolean' },
    },
    defaults: {
      content: 'Atajo: Ctrl + S',
      placement: 'top',
      delay: 100,
      disabled: false,
    },
  },
  examples: [{ name: 'basic', title: 'Tooltips en cuatro direcciones' }],
  a11y: ['Enlaza role="tooltip" mediante aria-describedby y permite cerrarlo con la tecla Escape.'],
  keywords: ['hint', 'hover', 'floating'],
});
