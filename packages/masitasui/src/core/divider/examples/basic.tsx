import { Divider } from '../divider';

export default function DividerBasicExample() {
  return (
    <div style={{ width: '100%' }}>
      <Divider variant="solid" />
      <Divider variant="dashed" label="FASE 2" />
      <Divider variant="pixel" label="BONUS" />
    </div>
  );
}
