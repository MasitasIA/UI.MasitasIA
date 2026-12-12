import { defineItem } from '../../../meta';

export default defineItem({
  name: 'table',
  title: 'Table',
  category: 'data-viz',
  description: 'Tabla semántica responsiva envuelta en región desplazable por teclado con soporte de filas cebreadas y modo compacto.',
  files: ['table.tsx', 'table.css'],
  api: [
    {
      name: 'Table',
      extends: 'table',
      props: [
        { name: 'caption', type: 'ReactNode', description: 'Título accesible <caption> de la tabla.' },
        { name: 'hideCaption', type: 'boolean', default: 'false', description: 'Oculta visualmente el caption preservándolo para lectores.' },
        { name: 'striped', type: 'boolean', default: 'false', description: 'Alterna color en filas pares.' },
        { name: 'compact', type: 'boolean', default: 'false', description: 'Reduce el relleno de celdas.' },
      ],
    },
  ],
  playground: {
    component: 'Table',
    controls: {
      caption: { type: 'text' },
      striped: { type: 'boolean' },
      compact: { type: 'boolean' },
      hideCaption: { type: 'boolean' },
    },
    defaults: {
      caption: 'Clasificación semanal',
      striped: true,
      compact: false,
      hideCaption: false,
    },
  },
  examples: [{ name: 'basic', title: 'Tabla de puntuaciones' }],
  keywords: ['grid', 'rows', 'tabular'],
});
