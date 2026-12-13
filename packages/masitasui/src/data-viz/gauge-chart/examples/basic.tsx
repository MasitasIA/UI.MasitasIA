import { Flex } from '../../../layouts/flex/flex';
import { GaugeChart } from '../gauge-chart';

export default function GaugeChartBasicExample() {
  return (
    <Flex gap={6} wrap="wrap" justify="center">
      <GaugeChart value={92} label="PERFORMANCE" unit="%" />
      <GaugeChart value={58} label="CPU LOAD" unit="%" />
      <GaugeChart value={24} max={60} label="FPS" unit="" />
    </Flex>
  );
}
