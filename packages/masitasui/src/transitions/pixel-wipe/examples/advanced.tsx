import { useState } from 'react';
import { Badge } from '../../../core/badge/badge';
import { Button } from '../../../core/button/button';
import { Select } from '../../../core/select/select';
import { Slider } from '../../../core/slider/slider';
import { Flex } from '../../../layouts/flex/flex';
import { PixelPanel } from '../../../layouts/pixel-panel/pixel-panel';
import { Stack } from '../../../layouts/stack/stack';
import { PixelWipe, type PixelWipeDirection } from '../pixel-wipe';

export default function AdvancedPixelWipeExample() {
  const [active, setActive] = useState(false);
  const [direction, setDirection] = useState<PixelWipeDirection>('diagonal');
  const [pixelSize, setPixelSize] = useState(10);
  const [duration, setDuration] = useState(640);

  return (
    <Stack gap={4}>
      <Flex gap={3} wrap="wrap" align="end">
        <div style={{ width: 170 }}>
          <Select
            size="sm"
            aria-label="Dirección del barrido"
            value={direction}
            onChange={(e) => setDirection(e.target.value as PixelWipeDirection)}
            options={[
              { value: 'diagonal', label: 'Diagonal escalonada' },
              { value: 'iris', label: 'Iris circular pixel' },
              { value: 'right', label: 'Izquierda → Derecha' },
              { value: 'left', label: 'Derecha → Izquierda' },
              { value: 'down', label: 'Arriba → Abajo' },
              { value: 'up', label: 'Abajo → Arriba' },
            ]}
          />
        </div>
        <div style={{ flex: '1 1 140px' }}>
          <Slider
            label={`Bloque (${pixelSize}px)`}
            min={4}
            max={20}
            step={2}
            value={pixelSize}
            onValueChange={setPixelSize}
          />
        </div>
        <div style={{ flex: '1 1 140px' }}>
          <Slider
            label={`Duración (${duration}ms)`}
            min={300}
            max={1300}
            step={50}
            value={duration}
            onValueChange={setDuration}
          />
        </div>
        <Button size="sm" onClick={() => setActive((v) => !v)}>
          Disparar barrido
        </Button>
      </Flex>

      <PixelWipe
        active={active}
        direction={direction}
        pixelSize={pixelSize}
        duration={duration}
        corners="pixel-lg"
        front={
          <PixelPanel title="ESCENA A · MENÚ PRINCIPAL" padding="md">
            <Badge tone="primary">PATRÓN: {direction.toUpperCase()}</Badge>
          </PixelPanel>
        }
        back={
          <PixelPanel title="ESCENA B · PARTIDA ACTIVA" padding="md">
            <Badge tone="success">BARRIDO COMPLETADO</Badge>
          </PixelPanel>
        }
      />
    </Stack>
  );
}
