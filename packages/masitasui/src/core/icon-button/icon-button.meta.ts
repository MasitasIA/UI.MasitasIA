import { defineItem } from '../../../meta';

export default defineItem({
  name: 'icon-button',
  title: 'IconButton',
  category: 'core',
  description:
    'Botón cuadrado para acciones de solo icono con etiqueta accesible obligatoria y las mismas variantes mecánicas de Button.',
  files: ['icon-button.tsx', 'icon-button.css'],
  api: [
    {
      name: 'IconButton',
      extends: 'button',
      props: [
        {
          name: 'label',
          type: 'string',
          required: true,
          description: 'Nombre accesible aplicado a aria-label y title.',
        },
        {
          name: 'icon',
          type: 'ReactNode',
          required: true,
          description: 'Icono a renderizar (p. ej. <PixelIcon />).',
        },
        {
          name: 'variant',
          type: "'primary' | 'secondary' | 'accent' | 'outline' | 'ghost' | 'danger'",
          default: "'outline'",
          description: 'Variante visual.',
        },
        {
          name: 'size',
          type: "'sm' | 'md' | 'lg'",
          default: "'md'",
          description: 'Dimensión cuadrada del botón.',
        },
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
    component: 'IconButton',
    controls: {
      label: { type: 'text' },
      variant: {
        type: 'select',
        options: ['primary', 'secondary', 'accent', 'outline', 'ghost', 'danger'],
      },
      size: { type: 'select', options: ['sm', 'md', 'lg'] },
      loading: { type: 'boolean' },
      disabled: { type: 'boolean' },
    },
    defaults: {
      label: 'Favorito',
      variant: 'primary',
      size: 'md',
      loading: false,
      disabled: false,
    },
  },
  examples: [{ name: 'basic', title: 'Acciones rápidas con iconos pixelados' }],
  a11y: ['Exige prop label en TypeScript para impedir botones de icono mudos en lectores de pantalla.'],
  keywords: ['icon', 'button', 'toolbar'],
});
