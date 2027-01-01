import { defineItem } from '../../../meta';

export default defineItem({
  name: 'divider',
  title: 'Divider',
  category: 'core',
  description: 'Separador horizontal o vertical con variantes sólida, punteada o patrón damero pixelado y etiqueta opcional.',
  files: ['divider.tsx', 'divider.css'],
  api: [
    {
      name: 'Divider',
      extends: 'div',
      props: [
        { name: 'orientation', type: "'horizontal' | 'vertical'", default: "'horizontal'", description: 'Dirección del separador.' },
        { name: 'variant', type: "'solid' | 'dashed' | 'pixel'", default: "'solid'", description: 'Patrón del trazo.' },
        { name: 'label', type: 'ReactNode', description: 'Texto o insignia centrada sobre el trazo.' },
      ],
    },
  ],
  playground: {
    component: 'Divider',
    controls: {
      variant: { type: 'select', options: ['solid', 'dashed', 'pixel'] },
      label: { type: 'text' },
    },
    defaults: {
      variant: 'pixel',
      label: 'FASE 2',
    },
  },
  examples: [{ name: 'basic', title: 'Trazos sólido, punteado y pixelado' }],
  a11y: [
    "Expone role=\"separator\" y aria-orientation coherente con la disposición horizontal o vertical.",
    "Si es puramente estético entre bloques ya delimitados, puede marcarse con aria-hidden=\"true\".",
  ],
  keywords: ['hr', 'separator', 'rule'],
});
