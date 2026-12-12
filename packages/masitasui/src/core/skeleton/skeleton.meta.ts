import { defineItem } from '../../../meta';

export default defineItem({
  name: 'skeleton',
  title: 'Skeleton',
  category: 'core',
  description: 'Marcador de posición de carga con barrido escalonado tipo sprite y variantes de línea, bloque y avatar.',
  files: ['skeleton.tsx', 'skeleton.css'],
  api: [
    {
      name: 'Skeleton',
      extends: 'span',
      props: [
        { name: 'variant', type: "'block' | 'line' | 'avatar'", default: "'block'", description: 'Geometría base.' },
        { name: 'width', type: 'number | string', description: 'Ancho explícito.' },
        { name: 'height', type: 'number | string', description: 'Alto explícito.' },
        { name: 'animated', type: 'boolean', default: 'true', description: 'Activa el barrido escalonado.' },
      ],
    },
  ],
  playground: {
    component: 'Skeleton',
    controls: {
      variant: { type: 'select', options: ['block', 'line', 'avatar'] },
      animated: { type: 'boolean' },
    },
    defaults: {
      variant: 'block',
      animated: true,
    },
  },
  examples: [{ name: 'basic', title: 'Tarjeta en estado de carga' }],
  keywords: ['loading', 'placeholder', 'shimmer'],
});
