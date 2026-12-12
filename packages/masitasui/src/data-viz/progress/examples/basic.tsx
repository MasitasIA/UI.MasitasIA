import { Progress } from '../progress';

export default function ProgressBasicExample() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12, maxWidth: 380 }}>
      <Progress label="Experiencia (XP)" value={72} showValue tone="primary" />
      <Progress label="Almacenamiento" value={45} showValue tone="accent" />
      <Progress label="Sincronizando registro…" indeterminate tone="secondary" />
    </div>
  );
}
