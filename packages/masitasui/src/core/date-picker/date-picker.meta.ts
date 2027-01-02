import { defineItem } from '../../../meta';

export default defineItem({
  name: 'date-picker',
  title: 'DatePicker',
  category: 'core',
  description:
    'Selector de fecha única o rango ISO (YYYY-MM-DD) con validación real de calendario (años bisiestos), localización dinámica de meses y días, fechas bloqueadas y navegación por mes/año.',
  files: ['date-picker.tsx', 'date-picker.css'],
  api: [
    {
      name: 'DatePicker',
      extends: 'div',
      props: [
        { name: 'mode', type: "'single' | 'range'", default: "'single'", description: 'Fecha individual o rango { start, end }.' },
        { name: 'value', type: 'string', description: 'Fecha controlada en formato YYYY-MM-DD (single).' },
        { name: 'defaultValue', type: 'string', description: 'Fecha inicial no controlada (single).' },
        { name: 'onValueChange', type: '(isoDate: string) => void', description: 'Callback al elegir una fecha (single).' },
        { name: 'rangeValue', type: 'DateRange', description: 'Rango controlado { start, end } (range).' },
        { name: 'onRangeChange', type: '(range: DateRange) => void', description: 'Callback al elegir un rango.' },
        { name: 'minDate', type: 'string', description: 'Fecha mínima permitida (YYYY-MM-DD).' },
        { name: 'maxDate', type: 'string', description: 'Fecha máxima permitida (YYYY-MM-DD).' },
        { name: 'disabledDates', type: 'readonly string[] | ((iso: string) => boolean)', description: 'Fechas específicas bloqueadas.' },
        { name: 'locale', type: 'string', default: "'es-ES'", description: 'Idioma regional para nombres de meses, días y primer día de la semana.' },
        { name: 'firstDayOfWeek', type: '0 | 1', description: 'Sobrescribe el primer día de la semana (0 = domingo, 1 = lunes).' },
        { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", description: 'Tamaño visual del control de entrada.' },
        { name: 'placeholder', type: 'string', description: 'Texto guía cuando no hay fecha seleccionada.' },
        { name: 'disabled', type: 'boolean', default: 'false', description: 'Deshabilita la interacción con el selector.' },
        { name: 'invalid', type: 'boolean', default: 'false', description: 'Marca visualmente el control como inválido.' },
        { name: 'onInvalid', type: '(reason: string) => void', description: 'Notifica props con fechas inexistentes o rangos invertidos.' },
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
    component: 'DatePicker',
    controls: {
      mode: { type: 'select', options: ['single', 'range'] },
      locale: { type: 'select', options: ['es-ES', 'en-US', 'pt-BR', 'ja-JP'] },
      size: { type: 'select', options: ['sm', 'md', 'lg'] },
      placeholder: { type: 'text' },
      disabled: { type: 'boolean' },
      invalid: { type: 'boolean' },
    },
    defaults: {
      mode: 'single',
      locale: 'es-ES',
      size: 'md',
      placeholder: 'Elegir fecha…',
      disabled: false,
      invalid: false,
    },
  },
  examples: [
    { name: 'basic', title: 'Selector de fecha controlado' },
    { name: 'advanced', title: 'Selección de rango, idiomas y fechas bloqueadas' },
  ],
  a11y: [
    'Expone aria-expanded, aria-controls y role="dialog" con navegación por flechas, salto de mes/año y cierre por Escape.',
    'Anuncia fechas inválidas recibidas por props en un contenedor role="alert" sin producir desbordes silenciosos de calendario.',
  ],
  keywords: ['calendar', 'date', 'range', 'fecha', 'picker', 'form', 'locale'],
});
