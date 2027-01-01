import { defineItem } from '../../../meta';

export default defineItem({
  name: 'container',
  title: 'Container',
  category: 'layouts',
  description: 'Contenedor centrado con anchos máximos predefinidos y relleno lateral responsivo.',
  files: ['container.tsx', 'container.css'],
  api: [
    {
      name: 'Container',
      extends: 'div',
      props: [
        { name: 'size', type: "'sm' | 'md' | 'lg' | 'xl' | 'full'", default: "'lg'", description: 'Ancho máximo del contenedor.' },
      ],
    },
  ],
  playground: {
    component: 'Container',
    childrenProp: 'children',
    controls: {
      size: { type: 'select', options: ['sm', 'md', 'lg', 'xl', 'full'] },
      children: { type: 'text' },
    },
    defaults: {
      size: 'md',
      children: 'Contenedor centrado con ancho máximo controlado.',
    },
  },
  examples: [{ name: 'basic', title: 'Contenedor centrado' }],
  a11y: [
    "Preserva márgenes laterales cómodos en móvil y escritorio para facilitar la lectura de líneas de hasta ~75 caracteres.",
    "Admite polimorfismo o composición con etiquetas semánticas (<main>, <section>) sin romper estilos.",
  ],
  keywords: ['layout', 'wrapper', 'width'],
});
