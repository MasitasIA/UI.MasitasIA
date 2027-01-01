import { defineItem } from '../../../meta';

export default defineItem({
  name: 'badge',
  title: 'Badge',
  category: 'core',
  description: 'Etiqueta compacta de estado, categoría o nivel con ocho tonos semánticos y tres variantes.',
  files: ['badge.tsx', 'badge.css'],
  api: [
    {
      name: 'Badge',
      extends: 'span',
      props: [
        {
          name: 'tone',
          type: "'primary' | 'secondary' | 'accent' | 'neutral' | 'success' | 'warning' | 'danger' | 'info'",
          default: "'neutral'",
          description: 'Tono semántico.',
        },
        {
          name: 'variant',
          type: "'subtle' | 'solid' | 'outline'",
          default: "'subtle'",
          description: 'Nivel de énfasis visual.',
        },
        {
          name: 'dot',
          type: 'boolean',
          default: 'false',
          description: 'Muestra un bloque cuadrado de estado.',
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
    component: 'Badge',
    childrenProp: 'children',
    controls: {
      children: { type: 'text' },
      tone: {
        type: 'select',
        options: ['primary', 'secondary', 'accent', 'neutral', 'success', 'warning', 'danger', 'info'],
      },
      variant: { type: 'select', options: ['subtle', 'solid', 'outline'] },
      dot: { type: 'boolean' },
    },
    defaults: {
      children: 'LVL 12',
      tone: 'primary',
      variant: 'solid',
      dot: true,
    },
  },
  examples: [{ name: 'basic', title: 'Tonos y variantes' }],
  a11y: [
    "Combina color, borde e icono/texto con contraste WCAG AA sin depender únicamente del matiz.",
    "Al usarse como contador dinámico, podés asociarlo con aria-describedby al elemento principal.",
  ],
  keywords: ['tag', 'chip', 'status', 'pill'],
});
