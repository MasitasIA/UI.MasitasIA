import { defineItem } from '../../../meta';

export default defineItem({
  name: 'stack',
  title: 'Stack',
  category: 'layouts',
  description: 'Apilamiento vertical u horizontal construido sobre Flex sin duplicar lógica de layout.',
  files: ['stack.tsx'],
  api: [
    {
      name: 'Stack',
      extends: 'div',
      props: [
        { name: 'direction', type: "'vertical' | 'horizontal'", default: "'vertical'", description: 'Eje de apilamiento.' },
        { name: 'gap', type: '0..12 | string', default: '4', description: 'Espaciado entre elementos.' },
        { name: 'align', type: "'start' | 'center' | 'end' | 'stretch' | 'baseline'", default: "'stretch'", description: 'Alineación transversal.' },
      ],
    },
  ],
  playground: {
    component: 'Stack',
    controls: {
      direction: { type: 'select', options: ['vertical', 'horizontal'] },
      align: { type: 'select', options: ['start', 'center', 'end', 'stretch'] },
      gap: { type: 'number', min: 0, max: 8, step: 1 },
    },
    defaults: {
      direction: 'vertical',
      align: 'start',
      gap: 3,
    },
  },
  examples: [{ name: 'basic', title: 'Columna con espaciado consistente' }],
  a11y: [
    "Ordena elementos verticalmente respetando estrictamente la secuencia natural de lectura y tabulación.",
    "Garantiza separación constante entre controles interactivos para evitar toques accidentales (WCAG 2.5.8).",
  ],
  keywords: ['vstack', 'hstack', 'column'],
});
