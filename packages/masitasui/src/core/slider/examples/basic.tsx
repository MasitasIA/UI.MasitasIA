import { Slider } from '../slider';

export default function SliderBasicExample() {
  return (
    <div style={{ maxWidth: 340 }}>
      <Slider label="Música de fondo" defaultValue={75} step={5} formatValue={(v) => `${v}%`} />
    </div>
  );
}
