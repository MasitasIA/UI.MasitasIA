import { Flex } from '../../../layouts/flex/flex';
import { GaugeChart } from '../gauge-chart';

export default function GaugeChartAdvancedExample() {
  return (
    <Flex gap={6} wrap="wrap" justify="center">
      <GaugeChart
        min={-40}
        max={60}
        value={-12}
        unit="°C"
        label="CRIO-NÚCLEO"
        ranges={[
          { upTo: 0, color: 'var(--ms-color-info)', label: 'Sub-cero' },
          { upTo: 35, color: 'var(--ms-color-accent)', label: 'Nominal' },
          { upTo: 60, color: 'var(--ms-color-danger)', label: 'Crítico' },
        ]}
      />
      <GaugeChart min={0} max={100} value={115} unit="%" label="OVERCLOCK" />
    </Flex>
  );
}
