import { defineItem } from '../../../meta';

export default defineItem({
  name: 'sparkles',
  title: 'Sparkles',
  category: 'effects',
  description: 'Destellos pixelados orbitando alrededor de títulos, insignias o precios destacados.',
  files: ['sparkles.tsx', 'sparkles.css'],
  api: [
    {
      name: 'Sparkles',
      extends: 'span',
      props: [
        { name: 'color', type: 'string', description: 'Color CSS opcional para las estrellas.' },
      ],
    },
  ],
  playground: {
    component: 'Sparkles',
    childrenProp: 'children',
    controls: {
      color: { type: 'color' },
      children: { type: 'text' },
    },
    defaults: {
      color: '#e39539',
      children: 'EDICIÓN COLECCIONISTA',
    },
  },
  examples: [{ name: 'basic', title: 'Texto destacado con destellos' }],
  keywords: ['stars', 'shine', 'highlight'],
});
