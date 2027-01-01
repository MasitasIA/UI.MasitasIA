import { defineItem } from '../../../meta';

export default defineItem({
  name: 'select',
  title: 'Select',
  category: 'core',
  description: 'Selector desplegable nativo estilizado con chevron pixelado y soporte completo de teclado y dispositivos móviles.',
  files: ['select.tsx', 'select.css'],
  api: [
    {
      name: 'Select',
      extends: 'select',
      props: [
        { name: 'options', type: 'readonly SelectOption[]', description: 'Arreglo opcional { value, label, disabled }.' },
        { name: 'placeholder', type: 'string', description: 'Opción inicial deshabilitada.' },
        { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", description: 'Altura del control.' },
        { name: 'invalid', type: 'boolean', default: 'false', description: 'Estado de error.' },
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
    component: 'Select',
    controls: {
      size: { type: 'select', options: ['sm', 'md', 'lg'] },
      placeholder: { type: 'text' },
      invalid: { type: 'boolean' },
      disabled: { type: 'boolean' },
    },
    defaults: {
      size: 'md',
      placeholder: 'Elegí dificultad…',
      invalid: false,
      disabled: false,
    },
  },
  examples: [{ name: 'basic', title: 'Selector de región' }],
  a11y: [
    "Construido sobre <select> nativo para garantizar máxima compatibilidad móvil, teclado y lectores de pantalla.",
    "Se integra con FormField heredando id, aria-invalid y mensajes de ayuda o error.",
  ],
  keywords: ['dropdown', 'picker', 'options'],
});
