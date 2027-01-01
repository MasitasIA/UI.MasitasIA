import { defineItem } from '../../../meta';

export default defineItem({
  name: 'radio',
  title: 'Radio',
  category: 'core',
  description: 'Grupo semántico <fieldset>/<legend> y botones de opción exclusivos con indicador cuadrado pixelado.',
  files: ['radio.tsx', 'radio.css'],
  api: [
    {
      name: 'RadioGroup',
      extends: 'fieldset',
      props: [
        { name: 'legend', type: 'ReactNode', description: 'Título semántico del grupo.' },
        { name: 'value', type: 'string', description: 'Valor seleccionado controlado.' },
        { name: 'defaultValue', type: 'string', description: 'Valor inicial no controlado.' },
        { name: 'onValueChange', type: '(value: string) => void', description: 'Callback al cambiar de opción.' },
      ],
    },
    {
      name: 'Radio',
      extends: 'input',
      props: [
        { name: 'value', type: 'string', required: true, description: 'Valor único de esta opción.' },
        { name: 'label', type: 'ReactNode', description: 'Texto visible de la opción.' },
        { name: 'description', type: 'ReactNode', description: 'Detalle secundario.' },
      ],
    },
  ],
  playground: {
    component: 'RadioGroup',
    controls: {
      legend: { type: 'text' },
      orientation: { type: 'select', options: ['vertical', 'horizontal'] },
      disabled: { type: 'boolean' },
    },
    defaults: {
      legend: 'Modo de distribución',
      orientation: 'vertical',
      disabled: false,
    },
  },
  examples: [{ name: 'basic', title: 'Selección de plan' }],
  a11y: [
    "Utiliza <input type=\"radio\"> nativo agrupado por name para navegación estándar con teclas de flecha.",
    "Recomendado envolver grupos de opciones en <fieldset> con <legend> descriptivo o FormField.",
  ],
  keywords: ['radiogroup', 'choice', 'option'],
});
