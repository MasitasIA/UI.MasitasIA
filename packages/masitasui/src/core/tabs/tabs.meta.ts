import { defineItem } from '../../../meta';

export default defineItem({
  name: 'tabs',
  title: 'Tabs',
  category: 'core',
  description: 'Pestañas WAI-ARIA con roving tabindex y navegación con flechas, Home y End.',
  files: ['tabs.tsx', 'tabs.css'],
  api: [
    {
      name: 'Tabs',
      extends: 'div',
      props: [
        { name: 'defaultValue', type: 'string', required: true, description: 'Pestaña inicial activa.' },
        { name: 'value', type: 'string', description: 'Pestaña activa controlada.' },
        { name: 'onValueChange', type: '(value: string) => void', description: 'Callback al cambiar de pestaña.' },
      ],
    },
    {
      name: 'Tab',
      extends: 'button',
      props: [
        { name: 'value', type: 'string', required: true, description: 'Identificador de la pestaña.' },
      ],
    },
    {
      name: 'TabPanel',
      extends: 'div',
      props: [
        { name: 'value', type: 'string', required: true, description: 'Identificador del panel correspondiente.' },
      ],
    },
  ],
  examples: [{ name: 'basic', title: 'Pestañas CLI vs npm' }],
  a11y: ['Implementa roles tablist/tab/tabpanel y navegación con ArrowLeft, ArrowRight, Home y End.'],
  keywords: ['tablist', 'tabpanel', 'switcher'],
});
