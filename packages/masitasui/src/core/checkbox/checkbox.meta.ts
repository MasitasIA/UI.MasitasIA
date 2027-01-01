import { defineItem } from '../../../meta';

export default defineItem({
  name: 'checkbox',
  title: 'Checkbox',
  category: 'core',
  description: 'Casilla de verificación sobre <input type="checkbox"> nativo con marca pixelada, estado indeterminado y área táctil amplia.',
  files: ['checkbox.tsx', 'checkbox.css'],
  api: [
    {
      name: 'Checkbox',
      extends: 'input',
      props: [
        { name: 'label', type: 'ReactNode', description: 'Etiqueta clicable asociada al control.' },
        { name: 'description', type: 'ReactNode', description: 'Descripción secundaria vinculada por aria-describedby.' },
        { name: 'indeterminate', type: 'boolean', default: 'false', description: 'Sincroniza la propiedad DOM indeterminate.' },
      ],
    },
  ],
  playground: {
    component: 'Checkbox',
    controls: {
      label: { type: 'text' },
      description: { type: 'text' },
      indeterminate: { type: 'boolean' },
      disabled: { type: 'boolean' },
    },
    defaults: {
      label: 'Guardar progreso automáticamente',
      description: 'Sincroniza al terminar cada nivel.',
      indeterminate: false,
      disabled: false,
    },
  },
  examples: [{ name: 'basic', title: 'Estados marcado, desmarcado e indeterminado' }],
  a11y: [
    "Basado en <input type=\"checkbox\"> nativo con soporte completo de Barra espaciadora y formularios HTML.",
    "Sincroniza la propiedad nativa indeterminate y conserva anillo focus-visible de alto contraste.",
  ],
  keywords: ['check', 'boolean', 'selection'],
});
