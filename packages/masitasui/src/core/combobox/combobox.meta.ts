import { defineItem } from '../../../meta';

export default defineItem({
  name: 'combobox',
  title: 'Combobox',
  category: 'core',
  description:
    'Selector con autocompletado normalizado, soporte de selección simple o múltiple con chips, creación de opciones personalizadas, búsqueda asíncrona y navegación completa por teclado.',
  files: ['combobox.tsx', 'combobox.css'],
  api: [
    {
      name: 'Combobox',
      extends: 'div',
      props: [
        { name: 'options', type: 'readonly ComboboxOption[]', required: true, description: 'Opciones disponibles.' },
        { name: 'value', type: 'string', description: 'Valor seleccionado controlado (modo simple).' },
        { name: 'defaultValue', type: 'string', description: 'Valor inicial no controlado (modo simple).' },
        { name: 'onValueChange', type: '(value: string) => void', description: 'Callback al elegir una opción.' },
        { name: 'multiple', type: 'boolean', default: 'false', description: 'Habilita selección múltiple con etiquetas.' },
        { name: 'values', type: 'string[]', description: 'Valores seleccionados controlados (modo múltiple).' },
        { name: 'defaultValues', type: 'string[]', description: 'Valores iniciales no controlados (modo múltiple).' },
        { name: 'onValuesChange', type: '(values: string[]) => void', description: 'Callback al cambiar selección múltiple.' },
        { name: 'creatable', type: 'boolean', default: 'false', description: 'Permite crear nuevas opciones desde el texto ingresado.' },
        { name: 'onCreateOption', type: '(inputValue: string) => void', description: 'Callback al crear una opción personalizada.' },
        { name: 'onSearchChange', type: '(query: string) => void', description: 'Se dispara al escribir en el buscador (ideal para búsqueda asíncrona).' },
        { name: 'loading', type: 'boolean', default: 'false', description: 'Muestra estado de carga asíncrona.' },
        { name: 'loadingMessage', type: 'string', default: "'Buscando opciones…'", description: 'Texto anunciado durante la carga.' },
        { name: 'filterOptions', type: 'boolean', default: 'true', description: 'Desactivalo cuando los resultados ya llegan filtrados desde el servidor.' },
        { name: 'placeholder', type: 'string', description: 'Texto guía del campo.' },
        { name: 'emptyMessage', type: 'string', default: "'Sin resultados'", description: 'Mensaje cuando no existen coincidencias.' },
        { name: 'clearable', type: 'boolean', default: 'true', description: 'Permite limpiar la selección actual.' },
        { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", description: 'Altura del control.' },
        { name: 'disabled', type: 'boolean', default: 'false', description: 'Deshabilita el control.' },
        { name: 'invalid', type: 'boolean', default: 'false', description: 'Marca el campo con error visual y aria-invalid.' },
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
  examples: [
    { name: 'basic', title: 'Combobox con búsqueda' },
    { name: 'advanced', title: 'Selección múltiple, creación y búsqueda asíncrona' },
  ],
  a11y: [
    'Implementa el patrón WAI-ARIA Combobox (role="combobox", aria-expanded, aria-controls, aria-activedescendant y listbox con aria-multiselectable).',
    'Soporta navegación por teclado con ArrowUp, ArrowDown, Home, End, Enter, Escape y Backspace para eliminar el último chip.',
    'Expone estados de búsqueda remota con aria-busy y role="status".',
  ],
  keywords: ['autocomplete', 'select', 'multiselect', 'creatable', 'async', 'search', 'form'],
});
