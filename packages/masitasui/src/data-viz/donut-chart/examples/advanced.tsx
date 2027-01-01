import { DonutChart } from '../donut-chart';

export default function DonutChartAdvancedExample() {
  return (
    <DonutChart
      legendPosition="bottom"
      centerLabel="RECURSOS"
      formatTooltip={(seg) => `${seg.label} → ${seg.value} MB (${seg.pct}%)`}
      data={[
        { id: 'sprites', label: 'Sprites', value: 48 },
        { id: 'audio', label: 'Audio', value: 32 },
        { id: 'cache', label: 'Caché vacía', value: 0 },
        { id: 'mapas', label: 'Mapas', value: 20 },
      ]}
    />
  );
}
