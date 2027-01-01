import { defineItem } from '../../../meta';

export default defineItem({
  name: 'radar-chart',
  title: 'RadarChart',
  category: 'data-viz',
  description:
    'Gráfico radar SVG con grilla poligonal Pixel Art, soporte multi-serie, nodos cuadrados enfocables por teclado, validación estricta Number.isFinite, leyenda interactiva y tooltips por eje.',
  files: ['radar-chart.tsx', 'radar-chart.css'],
  api: [
    {
      name: 'RadarChart',
      extends: 'div',
      props: [
        { name: 'axes', type: 'readonly string[]', required: true, description: 'Etiquetas de los ejes (mínimo 3).' },
        { name: 'series', type: 'readonly RadarChartSeries[]', required: true, description: 'Series comparativas con valores numéricos por eje.' },
        { name: 'max', type: 'number', description: 'Valor máximo de escala (automático si se omite).' },
        { name: 'levels', type: 'number', default: '4', description: 'Cantidad de anillos poligonales de referencia.' },
        { name: 'size', type: 'number', default: '260', description: 'Tamaño del lienzo SVG cuadrado en píxeles.' },
        { name: 'showLegend', type: 'boolean', default: 'true', description: 'Muestra botones para alternar series visibles.' },
        { name: 'showTooltip', type: 'boolean', default: 'true', description: 'Muestra detalle del eje enfocado.' },
        { name: 'onInvalid', type: '(reasons: string[]) => void', description: 'Notifica valores NaN, Infinity, negativos o ejes insuficientes.' },
      ],
    },
  ],
  examples: [
    { name: 'basic', title: 'Comparativa multi-serie (Stats RPG)' },
    { name: 'advanced', title: 'Métricas de calidad Frontend con escala fija' },
  ],
  a11y: [
    'Usa role="group" en el SVG para que cada nodo cuadrado (role="button", tabIndex=0) sea accesible por teclado sin anidar controles.',
    'La leyenda interactiva expone aria-pressed para alternar series sin depender exclusivamente del color.',
    'Informa configuraciones o valores inválidos mediante role="alert" y respeta prefers-reduced-motion.',
  ],
  keywords: ['radar', 'spider', 'chart', 'stats', 'rpg', 'comparison', 'svg'],
});
