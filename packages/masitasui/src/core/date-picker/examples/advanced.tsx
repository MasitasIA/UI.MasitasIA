import { useState } from 'react';
import { Flex } from '../../../layouts/flex/flex';
import { DatePicker, type DateRange } from '../date-picker';

export default function DatePickerAdvancedExample() {
  const [range, setRange] = useState<DateRange>({ start: '2026-12-10', end: '2026-12-18' });

  const isWeekend = (iso: string) => {
    const [y, m, d] = iso.split('-').map(Number);
    const day = new Date(y!, m! - 1, d!).getDay();
    return day === 0 || day === 6;
  };

  return (
    <Flex gap={4} wrap="wrap" align="start">
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        <strong style={{ fontSize: 12, fontFamily: 'var(--ms-font-display)' }}>
          Rango laboral (es-AR)
        </strong>
        <DatePicker
          mode="range"
          locale="es-AR"
          rangeValue={range}
          onRangeChange={setRange}
          minDate="2026-12-01"
          maxDate="2026-12-31"
          disabledDates={isWeekend}
          label="Rango de sprint"
        />
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        <strong style={{ fontSize: 12, fontFamily: 'var(--ms-font-display)' }}>
          English (en-US · Sunday start)
        </strong>
        <DatePicker locale="en-US" defaultValue="2024-02-29" label="Leap year date" />
      </div>
    </Flex>
  );
}
