import { HeatmapGrid } from '../heatmap-grid';

const sampleCells = Array.from({ length: 36 }, (_, i) => ({
  label: `Día ${i + 1}`,
  value: ((i * 7 + 3) % 11) * (i % 4 === 0 ? 0 : 1),
}));

export default function HeatmapGridBasicExample() {
  return <HeatmapGrid cells={sampleCells} columns={12} />;
}
