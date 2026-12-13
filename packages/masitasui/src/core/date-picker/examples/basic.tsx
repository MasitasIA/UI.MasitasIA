import { useState } from 'react';
import { DatePicker } from '../date-picker';

export default function DatePickerBasicExample() {
  const [date, setDate] = useState('2026-12-12');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <DatePicker value={date} onValueChange={setDate} label="Fecha de lanzamiento" />
      <small style={{ fontFamily: 'var(--ms-font-mono)', color: 'var(--ms-color-text-muted)' }}>
        ISO seleccionado: {date || 'ninguna'}
      </small>
    </div>
  );
}
