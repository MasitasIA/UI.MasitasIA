import { AreaChart } from '../area-chart';

export default function AreaChartBasicExample() {
  return (
    <AreaChart
      labels={['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb']}
      series={[
        { id: 'cli', label: 'Instalaciones CLI', data: [42, 58, 64, 91, 110, 128] },
        { id: 'npm', label: 'Descargas npm', data: [24, 30, 28, 45, 52, 61] },
      ]}
    />
  );
}
