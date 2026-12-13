import { defineItem } from '../../../meta';

export default defineItem({
  name: 'combobox',
  title: 'Combobox',
  category: 'core',
  description:
    'Selector con autocompletado y búsqueda normalizada (sin acentos ni mayúsculas), soporte ARIA listbox y navegación completa por teclado.',
  files: ['combobox.tsx', 'combobox.css'],
  api: [
    {
      name: 'Combobox',
      extends: 'div',
      props: [
        { name: 'options', type: 'readonly ComboboxOption[]', required: true, description: 'Opciones disponibles.' },
        { name: 'value', type: 'string', description: 'Valor seleccionado controlado.' },
        { name: 'defaultValue', type: 'string', description: 'Valor inicial no controlado.' },
        { name: 'onValueChange', type: '(value: string) => void', description: 'Callback al elegir una opción.' },
        { name: 'placeholder', type: 'string', description: 'Texto guía del campo.' },
        { name: 'clearable', type: 'boolean', default: 'true', description: 'Permite limpiar la selección actual.' },
        { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", description: 'Altura del control.' },
        { name: 'disabled', type: 'boolean', default: 'false', description: 'Deshabilita el control.' },
      ],
    },
  ],
  examples: [{ name: 'basic', title: 'Combobox con búsqueda' }],
  a11y: [
    'Implementa el patrón WAI-ARIA Combobox (role="combobox", aria-expanded, aria-controls, aria-activedescendant y listbox).',
  ],
  keywords: ['autocomplete', 'select', 'search', 'filter', 'form'],
});
