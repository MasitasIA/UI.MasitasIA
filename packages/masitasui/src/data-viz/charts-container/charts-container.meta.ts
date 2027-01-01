import { defineItem } from '../../../meta';

export default defineItem({
  name: 'charts-container',
  title: 'ChartsContainer',
  category: 'data-viz',
  description: 'Contenedor de visualización con leyenda, barra de herramientas y estados de carga/vacío, más gráficos SVG pixelados propios (PixelBarChart, PixelLineChart y PixelSparkline).',
  files: ['charts-container.tsx', 'charts-container.css'],
  api: [
    {
      name: 'ChartsContainer',
      extends: 'div',
      props: [
        { name: 'title', type: 'ReactNode', required: true, description: 'Título del gráfico.' },
        { name: 'subtitle', type: 'ReactNode', description: 'Subtítulo explicativo.' },
        { name: 'legend', type: 'readonly ChartLegendItem[]', description: 'Ítems { label, color } en el pie.' },
        { name: 'loading', type: 'boolean', default: 'false', description: 'Muestra Spinner centrado.' },
        { name: 'empty', type: 'boolean', default: 'false', description: 'Muestra estado sin datos.' },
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
    {
      name: 'PixelBarChart',
      props: [
        { name: 'data', type: 'readonly ChartDatum[]', required: true, description: 'Barras { label, value, color? }.' },
        { name: 'height', type: 'number', default: '180', description: 'Altura del viewBox SVG.' },
      ],
    },
    {
      name: 'PixelLineChart',
      props: [
        { name: 'data', type: 'readonly ChartDatum[]', required: true, description: 'Serie temporal.' },
        { name: 'stepped', type: 'boolean', default: 'true', description: 'Trazo ortogonal escalonado estilo retro.' },
      ],
    },
  ],
  playground: {
    component: 'ChartsContainer',
    controls: {
      title: { type: 'text' },
      subtitle: { type: 'text' },
      loading: { type: 'boolean' },
      empty: { type: 'boolean' },
    },
    defaults: {
      title: 'Instalaciones semanales',
      subtitle: 'Últimos 6 días',
      loading: false,
      empty: false,
    },
  },
  examples: [{ name: 'basic', title: 'Barras y serie escalonada en vivo' }],
  a11y: [
    "Agrupa título, herramientas, lienzo SVG con role=\"img\" y leyenda textual para no depender solo del color.",
    "Comunica estados de carga y ausencia de datos de forma textual y accesible.",
  ],
  keywords: ['chart', 'bar-chart', 'line-chart', 'sparkline', 'svg'],
});
