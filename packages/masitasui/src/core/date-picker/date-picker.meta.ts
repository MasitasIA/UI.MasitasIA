import { defineItem } from '../../../meta';

export default defineItem({
  name: 'date-picker',
  title: 'DatePicker',
  category: 'core',
  description:
    'Selector de fechas pixel art con calendario mensual en formato ISO (YYYY-MM-DD), límites min/max y navegación por teclado.',
  files: ['date-picker.tsx', 'date-picker.css'],
  api: [
    {
      name: 'DatePicker',
      extends: 'div',
      props: [
        { name: 'value', type: 'string', description: 'Fecha controlada en formato YYYY-MM-DD.' },
        { name: 'defaultValue', type: 'string', description: 'Fecha inicial no controlada.' },
        { name: 'onValueChange', type: '(isoDate: string) => void', description: 'Callback al elegir una fecha.' },
        { name: 'min', type: 'string', description: 'Fecha mínima permitida (YYYY-MM-DD).' },
        { name: 'max', type: 'string', description: 'Fecha máxima permitida (YYYY-MM-DD).' },
        { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", description: 'Altura del disparador.' },
        { name: 'disabled', type: 'boolean', default: 'false', description: 'Deshabilita el control.' },
        { name: 'invalid', type: 'boolean', default: 'false', description: 'Estado de validación con error.' },
      ],
    },
  ],
  playground: {
    component: 'DatePicker',
    controls: {
      size: { type: 'select', options: ['sm', 'md', 'lg'] },
      placeholder: { type: 'text' },
      disabled: { type: 'boolean' },
      invalid: { type: 'boolean' },
    },
    defaults: {
      size: 'md',
      placeholder: 'Elegir fecha de lanzamiento…',
      disabled: false,
      invalid: false,
    },
  },
  examples: [{ name: 'basic', title: 'Selector de fecha controlado' }],
  a11y: [
    'Expone aria-expanded, aria-controls y role="dialog" con grilla navegable por flechas y cierre por Escape.',
  ],
  keywords: ['calendar', 'date', 'fecha', 'picker', 'form'],
});
