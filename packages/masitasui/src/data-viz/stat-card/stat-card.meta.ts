import { defineItem } from '../../../meta';

export default defineItem({
  name: 'stat-card',
  title: 'StatCard',
  category: 'data-viz',
  description: 'Tarjeta de métrica KPI para dashboards SaaS con cifra principal en fuente pixel, indicador de tendencia e icono.',
  files: ['stat-card.tsx', 'stat-card.css'],
  api: [
    {
      name: 'StatCard',
      extends: 'div',
      props: [
        { name: 'label', type: 'ReactNode', required: true, description: 'Nombre de la métrica.' },
        { name: 'value', type: 'ReactNode', required: true, description: 'Valor destacado.' },
        { name: 'delta', type: 'string', description: 'Variación porcentual o numérica.' },
        { name: 'trend', type: "'up' | 'down' | 'neutral'", default: "'neutral'", description: 'Dirección de la tendencia.' },
        { name: 'hint', type: 'ReactNode', description: 'Periodo o aclaración.' },
      ],
    },
  ],
  playground: {
    component: 'StatCard',
    controls: {
      label: { type: 'text' },
      value: { type: 'text' },
      delta: { type: 'text' },
      trend: { type: 'select', options: ['up', 'down', 'neutral'] },
      hint: { type: 'text' },
    },
    defaults: {
      label: 'USUARIOS ACTIVOS',
      value: '14.820',
      delta: '+18%',
      trend: 'up',
      hint: 'vs. mes anterior',
    },
  },
  examples: [{ name: 'basic', title: 'Métricas de panel de control' }],
  a11y: [
    "Presenta métrica, etiqueta y variación con texto real seleccionable e iconos decorativos ocultos a ARIA.",
    "Expresa tendencias positivas o negativas mediante signo/símbolo además del color semántico.",
  ],
  keywords: ['kpi', 'metric', 'dashboard', 'analytics'],
});
