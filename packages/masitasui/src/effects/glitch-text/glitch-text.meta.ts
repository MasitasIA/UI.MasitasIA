import { defineItem } from '../../../meta';

export default defineItem({
  name: 'glitch-text',
  title: 'GlitchText',
  category: 'effects',
  description: 'Desfase cromático pixelado de doble canal activado al pasar el cursor o en bucle continuo.',
  files: ['glitch-text.tsx', 'glitch-text.css'],
  api: [
    {
      name: 'GlitchText',
      extends: 'span',
      props: [
        { name: 'text', type: 'string', required: true, description: 'Texto a renderizar.' },
        { name: 'trigger', type: "'hover' | 'loop'", default: "'hover'", description: 'Cuándo se activa el desfase.' },
      ],
    },
  ],
  playground: {
    component: 'GlitchText',
    controls: {
      text: { type: 'text' },
      trigger: { type: 'select', options: ['hover', 'loop'] },
    },
    defaults: {
      text: 'GAME OVER? JAMÁS',
      trigger: 'loop',
    },
  },
  examples: [{ name: 'basic', title: 'Texto con efecto glitch al pasar el cursor' }],
  keywords: ['chromatic', 'glitch', 'title', 'display'],
});
