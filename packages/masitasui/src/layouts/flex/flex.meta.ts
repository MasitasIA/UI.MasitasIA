import { defineItem } from '../../../meta';

export default defineItem({
  name: 'flex',
  title: 'Flex',
  category: 'layouts',
  description: 'Primitiva Flexbox conectada a la escala de espaciado --ms-space-*.',
  files: ['flex.tsx', 'flex.css'],
  api: [
    {
      name: 'Flex',
      extends: 'div',
      props: [
        { name: 'direction', type: "'row' | 'column' | 'row-reverse' | 'column-reverse'", default: "'row'", description: 'Dirección del eje principal.' },
        { name: 'align', type: "'start' | 'center' | 'end' | 'stretch' | 'baseline'", default: "'stretch'", description: 'Alineación transversal.' },
        { name: 'justify', type: "'start' | 'center' | 'end' | 'between' | 'around' | 'evenly'", default: "'start'", description: 'Distribución en el eje principal.' },
        { name: 'wrap', type: "'nowrap' | 'wrap' | 'wrap-reverse'", default: "'nowrap'", description: 'Salto de línea.' },
        { name: 'gap', type: '0..12 | string', default: '3', description: 'Paso de la escala --ms-space-* o longitud CSS.' },
      ],
    },
  ],
  playground: {
    component: 'Flex',
    controls: {
      direction: { type: 'select', options: ['row', 'column', 'row-reverse', 'column-reverse'] },
      align: { type: 'select', options: ['start', 'center', 'end', 'stretch'] },
      justify: { type: 'select', options: ['start', 'center', 'end', 'between', 'around', 'evenly'] },
      wrap: { type: 'select', options: ['nowrap', 'wrap'] },
      gap: { type: 'number', min: 0, max: 8, step: 1 },
    },
    defaults: {
      direction: 'row',
      align: 'center',
      justify: 'between',
      wrap: 'wrap',
      gap: 3,
    },
  },
  examples: [{ name: 'basic', title: 'Fila flexible con separación uniforme' }],
  a11y: [
    "Conserva el flujo lógico del DOM; evitá usar row-reverse o column-reverse cuando contenga elementos enfocables.",
    "Facilita espaciados consistentes mediante tokens --ms-space-* para cumplir áreas táctiles mínimas.",
  ],
  keywords: ['flexbox', 'row', 'layout'],
});
