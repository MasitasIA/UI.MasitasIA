import { FunnelChart } from '../funnel-chart';

export default function FunnelChartBasicExample() {
  return (
    <FunnelChart
      stages={[
        { id: 'visits', label: 'Visitas a documentación', value: 2400 },
        { id: 'sandbox', label: 'Pruebas en LiveEditor', value: 1320 },
        { id: 'install', label: 'npx masitasui add', value: 780 },
        { id: 'deploy', label: 'Apps desplegadas', value: 420 },
      ]}
    />
  );
}
