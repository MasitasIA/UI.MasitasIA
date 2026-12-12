import { HealthBar } from '../health-bar';

export default function HealthBarBasicExample() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <HealthBar value={4} max={5} variant="hearts" label="Vidas" />
      <HealthBar value={6} max={8} variant="segments" label="Escudo" />
    </div>
  );
}
