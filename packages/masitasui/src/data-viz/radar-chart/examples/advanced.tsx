import { RadarChart } from '../radar-chart';

export default function RadarChartAdvancedExample() {
  return (
    <RadarChart
      size={280}
      levels={5}
      max={100}
      label="Auditoría de calidad MasitasUI"
      axes={['A11y', 'SSR', 'Bundle', 'DX', 'SEO', 'Tests']}
      series={[
        { id: 'v04', label: 'v0.4.0', values: [94, 96, 82, 88, 92, 90] },
        { id: 'v05', label: 'v0.5.0', values: [98, 98, 86, 95, 96, 96] },
      ]}
      formatTooltip={(pt) => `${pt.seriesLabel} → ${pt.axis}: ${pt.value}/100`}
    />
  );
}
