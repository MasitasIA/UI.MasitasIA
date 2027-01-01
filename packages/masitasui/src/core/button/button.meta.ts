import { defineItem } from '../../../meta';

export default defineItem({
  name: 'button',
  title: 'Button',
  category: 'core',
  description:
    'Botón con sombra dura de bloque, hundimiento mecánico al presionar, estado de carga pixelado y seis variantes visuales.',
  files: ['button.tsx', 'button.css'],
  api: [
    {
      name: 'Button',
      extends: 'button',
      props: [
        {
          name: 'variant',
          type: "'primary' | 'secondary' | 'accent' | 'outline' | 'ghost' | 'danger'",
          default: "'primary'",
          description: 'Estilo visual del botón.',
        },
        {
          name: 'size',
          type: "'sm' | 'md' | 'lg'",
          default: "'md'",
          description: 'Altura, relleno y escala tipográfica.',
        },
        {
          name: 'corners',
          type: "'sharp' | 'pixel' | 'pixel-lg' | 'pixel-xl' | 'pill' | 'circle'",
          default: "'sharp'",
          description: 'Geometría pixel art de las esquinas: rectas, 1/2/3 escalones, cápsula o círculo.',
        },
        {
          name: 'borderStyle',
          type: "'solid' | 'bevel' | 'double' | 'dashed' | 'none'",
          default: "'solid'",
          description: 'Acabado visual del borde (sólido, bisel 3D, doble RPG, discontinuo o sin borde).',
        },
        {
          name: 'loading',
          type: 'boolean',
          default: 'false',
          description: 'Muestra animación pixelada de espera, deshabilita clicks y marca aria-busy.',
        },
        {
          name: 'fullWidth',
          type: 'boolean',
          default: 'false',
          description: 'Expande el botón al 100% de su contenedor.',
        },
        {
          name: 'leftIcon',
          type: 'ReactNode',
          description: 'Elemento decorativo a la izquierda del texto.',
        },
        {
          name: 'rightIcon',
          type: 'ReactNode',
          description: 'Elemento decorativo a la derecha del texto.',
        },
      ],
    },
  ],
  cssVars: [
    { name: '--ms-btn-bg', description: 'Color de fondo en reposo.' },
    { name: '--ms-btn-fg', description: 'Color de texto e iconos.' },
    { name: '--ms-btn-border', description: 'Color del borde.' },
    { name: '--ms-btn-depth', description: 'Desplazamiento de la sombra de bloque.' },
  ],
  playground: {
    component: 'Button',
    childrenProp: 'children',
    controls: {
      children: { type: 'text' },
      variant: {
        type: 'select',
        options: ['primary', 'secondary', 'accent', 'outline', 'ghost', 'danger'],
      },
      size: { type: 'select', options: ['sm', 'md', 'lg'] },
      corners: {
        type: 'select',
        options: ['sharp', 'pixel', 'pixel-lg', 'pixel-xl', 'pill', 'circle'],
      },
      borderStyle: {
        type: 'select',
        options: ['solid', 'bevel', 'double', 'dashed', 'none'],
      },
      loading: { type: 'boolean' },
      disabled: { type: 'boolean' },
      fullWidth: { type: 'boolean' },
    },
    defaults: {
      children: 'Iniciar partida',
      variant: 'primary',
      size: 'md',
      corners: 'sharp',
      borderStyle: 'solid',
      loading: false,
      disabled: false,
      fullWidth: false,
    },
  },
  examples: [
    { name: 'variants', title: 'Variantes y tamaños' },
    { name: 'with-icons', title: 'Con iconos y estado de carga' },
  ],
  a11y: [
    'Usa <button type="button"> por defecto para evitar envíos accidentales dentro de formularios.',
    'Anillo de foco de alto contraste con :focus-visible y respeto de prefers-reduced-motion.',
  ],
  keywords: ['action', 'cta', 'submit', 'arcade'],
});
