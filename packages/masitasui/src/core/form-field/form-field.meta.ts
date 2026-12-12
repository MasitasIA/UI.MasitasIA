import { defineItem } from '../../../meta';

export default defineItem({
  name: 'form-field',
  title: 'FormField',
  category: 'core',
  description: 'Envoltorio accesible que vincula automáticamente label, texto de ayuda, mensaje de error y aria-describedby con cualquier control hijo.',
  files: ['form-field.tsx', 'form-field.css'],
  api: [
    {
      name: 'FormField',
      extends: 'div',
      props: [
        { name: 'label', type: 'ReactNode', description: 'Etiqueta asociada al control.' },
        { name: 'hint', type: 'ReactNode', description: 'Texto auxiliar enlazado por aria-describedby.' },
        { name: 'error', type: 'ReactNode', description: 'Mensaje de error anunciado con role="alert" y aria-invalid.' },
        { name: 'required', type: 'boolean', default: 'false', description: 'Marca el control como obligatorio.' },
      ],
    },
  ],
  playground: {
    component: 'FormField',
    controls: {
      label: { type: 'text' },
      hint: { type: 'text' },
      error: { type: 'text' },
      required: { type: 'boolean' },
      disabled: { type: 'boolean' },
    },
    defaults: {
      label: 'Alias de jugador',
      hint: 'Entre 3 y 16 caracteres.',
      error: '',
      required: true,
      disabled: false,
    },
  },
  examples: [{ name: 'basic', title: 'Campo con ayuda y estado de error' }],
  a11y: ['Propaga id, aria-describedby, aria-invalid y required por contexto a Input, Textarea y Select.'],
  keywords: ['form', 'label', 'validation', 'error'],
});
