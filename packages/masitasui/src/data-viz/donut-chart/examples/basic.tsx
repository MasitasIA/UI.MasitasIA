import { DonutChart } from '../donut-chart';

export default function DonutChartBasicExample() {
  return (
    <DonutChart
      centerLabel="ITEMS"
      data={[
        { label: 'Core UI', value: 31 },
        { label: 'Layouts', value: 7 },
        { label: 'Data Viz', value: 8 },
        { label: 'Pixel Art', value: 7 },
        { label: 'Efectos', value: 10 },
      ]}
    />
  );
}
