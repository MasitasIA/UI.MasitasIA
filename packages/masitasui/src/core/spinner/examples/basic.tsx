import { Spinner } from '../spinner';

export default function SpinnerBasicExample() {
  return (
    <div style={{ display: 'flex', gap: 18, alignItems: 'center' }}>
      <Spinner size="sm" />
      <Spinner size="md" />
      <Spinner size="lg" />
    </div>
  );
}
