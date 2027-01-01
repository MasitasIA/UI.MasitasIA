import { PieChart } from '../pie-chart';

export default function PieChartBasicExample() {
  return (
    <PieChart
      data={[
        { id: 'cli', label: 'CLI + Registry', value: 62 },
        { id: 'npm', label: 'Paquete npm', value: 28 },
        { id: 'manual', label: 'Copia directa', value: 10 },
      ]}
    />
  );
}
