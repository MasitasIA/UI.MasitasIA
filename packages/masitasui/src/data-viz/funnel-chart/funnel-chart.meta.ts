import { defineItem } from '../../../meta';

export default defineItem({
  name: 'funnel-chart',
  title: 'FunnelChart',
  category: 'data-viz',
  description:
    'Gráfico de embudo Pixel Art por etapas con valores absolutos, porcentaje acumulado respecto al inicio, indicadores de conversión entre pasos, tooltips y orientación vertical u horizontal.',
  files: ['funnel-chart.tsx', 'funnel-chart.css'],
  api: [
    {
      name: 'FunnelChart',
      extends: 'div',
      props: [
        { name: 'stages', type: 'readonly FunnelStage[]', required: true, description: 'Etapas ordenadas con label, value y color opcional.' },
        { name: 'orientation', type: "'vertical' | 'horizontal'", default: "'vertical'", description: 'Disposición visual del embudo.' },
        { name: 'showConversion', type: 'boolean', default: 'true', description: 'Muestra tasa de conversión entre etapas consecutivas.' },
        { name: 'showPercentage', type: 'boolean', default: 'true', description: 'Muestra porcentaje respecto a la etapa inicial.' },
        { name: 'formatStageLabel', type: '(stage: NormalizedFunnelStage) => ReactNode', description: 'Personaliza la etiqueta de cada etapa.' },
        { name: 'formatValue', type: '(value: number, stage: NormalizedFunnelStage) => ReactNode', description: 'Personaliza el valor mostrado.' },
        { name: 'showTooltip', type: 'boolean', default: 'true', description: 'Muestra resumen detallado al enfocar o seleccionar una etapa.' },
        { name: 'onInvalid', type: '(reasons: string[]) => void', description: 'Notifica valores NaN, Infinity o negativos.' },
      ],
    },
  ],
  examples: [
    { name: 'basic', title: 'Embudo de conversión vertical' },
    { name: 'advanced', title: 'Embudo horizontal con formato personalizado' },
  ],
  a11y: [
    'Estructura las etapas en una lista ordenada <ol> para preservar la secuencia lógica en lectores de pantalla.',
    'Cada etapa es un botón interactivo con aria-pressed y conversión anunciada con texto explícito.',
    'Respeta prefers-reduced-motion y notifica datos inválidos mediante role="alert".',
  ],
  keywords: ['funnel', 'conversion', 'pipeline', 'stages', 'chart', 'analytics'],
});
