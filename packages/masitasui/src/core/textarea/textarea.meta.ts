import { defineItem } from '../../../meta';

export default defineItem({
  name: 'textarea',
  title: 'Textarea',
  category: 'core',
  description: 'Área de texto multilínea con tipografía legible, bisel interior pixelado y conexión con FormField.',
  files: ['textarea.tsx', 'textarea.css'],
  api: [
    {
      name: 'Textarea',
      extends: 'textarea',
      props: [
        { name: 'rows', type: 'number', default: '4', description: 'Cantidad inicial de líneas visibles.' },
        { name: 'resize', type: "'vertical' | 'none' | 'both'", default: "'vertical'", description: 'Control de redimensionamiento.' },
        { name: 'invalid', type: 'boolean', default: 'false', description: 'Estado de validación fallida.' },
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
    component: 'Textarea',
    controls: {
      placeholder: { type: 'text' },
      rows: { type: 'number', min: 2, max: 10, step: 1 },
      resize: { type: 'select', options: ['vertical', 'none', 'both'] },
      invalid: { type: 'boolean' },
      disabled: { type: 'boolean' },
    },
    defaults: {
      placeholder: 'Escribí las notas de la misión…',
      rows: 4,
      resize: 'vertical',
      invalid: false,
      disabled: false,
    },
  },
  examples: [{ name: 'basic', title: 'Nota multilínea' }],
  a11y: [
    "Conserva redimensionamiento vertical accesible y se enlaza automáticamente con FormField (aria-invalid / aria-describedby).",
    "Respeta estados disabled y readOnly nativos con contraste legible.",
  ],
  keywords: ['multiline', 'notes', 'comment'],
});
