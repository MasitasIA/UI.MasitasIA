import { RadarChart } from '../radar-chart';

export default function RadarChartBasicExample() {
  return (
    <RadarChart
      axes={['ATQ', 'DEF', 'VEL', 'MAG', 'SUERTE']}
      max={100}
      series={[
        { id: 'knight', label: 'Caballero', values: [88, 92, 54, 35, 60] },
        { id: 'mage', label: 'Maga Pixel', values: [42, 48, 76, 96, 82] },
      ]}
    />
  );
}
