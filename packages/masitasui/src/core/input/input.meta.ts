import { defineItem } from '../../../meta';

export default defineItem({
  name: 'input',
  title: 'Input',
  category: 'core',
  description: 'Campo de texto con bisel interior pixelado, slots laterales de iconos y conexión automática con FormField.',
  files: ['input.tsx', 'input.css'],
  api: [
    {
      name: 'Input',
      extends: 'input',
      props: [
        { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", description: 'Altura del campo.' },
        { name: 'invalid', type: 'boolean', default: 'false', description: 'Estado visual y semántico de error.' },
        { name: 'leftAddon', type: 'ReactNode', description: 'Icono o prefijo dentro del campo.' },
        { name: 'rightAddon', type: 'ReactNode', description: 'Icono o sufijo dentro del campo.' },
      ],
    },
  ],
  playground: {
    component: 'Input',
    controls: {
      placeholder: { type: 'text' },
      size: { type: 'select', options: ['sm', 'md', 'lg'] },
      invalid: { type: 'boolean' },
      disabled: { type: 'boolean' },
    },
    defaults: {
      placeholder: 'Buscar componente…',
      size: 'md',
      invalid: false,
      disabled: false,
    },
  },
  examples: [{ name: 'basic', title: 'Con iconos y tamaños' }],
  keywords: ['textbox', 'search', 'input'],
});
