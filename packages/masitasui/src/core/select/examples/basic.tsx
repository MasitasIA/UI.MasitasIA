import { Select } from '../select';

export default function SelectBasicExample() {
  return (
    <div style={{ maxWidth: 280 }}>
      <Select
        aria-label="Seleccionar dificultad"
        defaultValue="normal"
        options={[
          { value: 'casual', label: 'Casual — Paseo dulce' },
          { value: 'normal', label: 'Normal — Equilibrado' },
          { value: 'hardcore', label: 'Hardcore — 1 vida' },
        ]}
      />
    </div>
  );
}
