import { defineItem } from '../../../meta';

export default defineItem({
  name: 'switch',
  title: 'Switch',
  category: 'core',
  description: 'Interruptor binario tipo palanca con role="switch" y desplazamiento por pasos discretos.',
  files: ['switch.tsx', 'switch.css'],
  api: [
    {
      name: 'Switch',
      extends: 'input',
      props: [
        { name: 'label', type: 'ReactNode', description: 'Etiqueta asociada al interruptor.' },
        { name: 'size', type: "'sm' | 'md'", default: "'md'", description: 'Escala del interruptor.' },
      ],
    },
  ],
  playground: {
    component: 'Switch',
    controls: {
      label: { type: 'text' },
      size: { type: 'select', options: ['sm', 'md'] },
      defaultChecked: { type: 'boolean' },
      disabled: { type: 'boolean' },
    },
    defaults: {
      label: 'Sonido 8-bit activo',
      size: 'md',
      defaultChecked: true,
      disabled: false,
    },
  },
  examples: [{ name: 'basic', title: 'Interruptores de configuración' }],
  a11y: [
    "Implementa <input type=\"checkbox\" role=\"switch\"> nativo operable con Espacio y clic sobre su etiqueta.",
    "Comunica el cambio de estado visualmente por posición y relleno, no únicamente por color.",
  ],
  keywords: ['toggle', 'lever', 'on-off'],
});
