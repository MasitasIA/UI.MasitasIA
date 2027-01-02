import { useState } from 'react';
import { Flex } from 'masitasui';
import { QuantityStepper } from '../quantity-stepper';

export default function BasicQuantityStepper() {
  const [qty, setQty] = useState(2);
  return (
    <Flex gap={3} align="center" wrap="wrap">
      <QuantityStepper value={qty} onValueChange={setQty} min={1} max={10} corners="pixel" />
      <span style={{ fontSize: 13, color: 'var(--ms-color-text-muted)' }}>
        Unidades seleccionadas: <strong>{qty}</strong>
      </span>
    </Flex>
  );
}
