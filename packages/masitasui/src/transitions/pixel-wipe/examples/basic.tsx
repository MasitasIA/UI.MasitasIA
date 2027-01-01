import { useState } from 'react';
import { Badge } from '../../../core/badge/badge';
import { Select } from '../../../core/select/select';
import { Slider } from '../../../core/slider/slider';
import { Flex } from '../../../layouts/flex/flex';
import { Stack } from '../../../layouts/stack/stack';
import { PixelWipe, type PixelWipeDirection } from '../pixel-wipe';

export default function BasicPixelWipeExample() {
  const [direction, setDirection] = useState<PixelWipeDirection>('diagonal');
  const [pixelSize, setPixelSize] = useState(14);
  const [borderWidth, setBorderWidth] = useState(2);
  const [scrollSpeed, setScrollSpeed] = useState(1.8);

  return (
    <Stack gap={3}>
      <Flex gap={3} wrap="wrap" align="end">
        <div style={{ width: 170 }}>
          <Select
            size="sm"
            aria-label="Dirección del corte"
            value={direction}
            onChange={(e) => setDirection(e.target.value as PixelWipeDirection)}
            options={[
              { value: 'diagonal', label: 'Diagonal escalonada' },
              { value: 'iris', label: 'Arco central (Iris)' },
              { value: 'left', label: 'Diagonal inversa' },
              { value: 'down', label: 'Corte horizontal' },
            ]}
          />
        </div>
        <div style={{ flex: '1 1 150px' }}>
          <Slider
            label={`Cubitos (${pixelSize}px)`}
            min={6}
            max={28}
            step={2}
            value={pixelSize}
            onValueChange={setPixelSize}
          />
        </div>
        <div style={{ flex: '1 1 130px' }}>
          <Slider
            label={`Borde (${borderWidth}px)`}
            min={0}
            max={6}
            step={1}
            value={borderWidth}
            onValueChange={setBorderWidth}
          />
        </div>
        <div style={{ flex: '1 1 130px' }}>
          <Slider
            label={`Velocidad (${scrollSpeed.toFixed(1)}x)`}
            min={0.5}
            max={3.5}
            step={0.5}
            value={scrollSpeed}
            onValueChange={setScrollSpeed}
          />
        </div>
      </Flex>

      <div
        style={{
          height: 260,
          overflowY: 'auto',
          border: 'var(--ms-border-width) solid var(--ms-color-border)',
        }}
      >
        <section
          style={{
            padding: 24,
            minHeight: 175,
            backgroundColor: 'var(--ms-color-surface)',
            color: 'var(--ms-color-text)',
          }}
        >
          <Stack gap={2}>
            <Badge tone="primary">SECCIÓN SUPERIOR · WIPE</Badge>
            <p style={{ margin: 0, fontSize: 13, color: 'var(--ms-color-text-muted)' }}>
              Separador escalonado limpio que toma automáticamente los colores de cada sección.
            </p>
          </Stack>
        </section>

        <PixelWipe
          mode="divider"
          height={84}
          direction={direction}
          pixelSize={pixelSize}
          borderWidth={borderWidth}
          scrollSpeed={scrollSpeed}
          borderColor="var(--ms-color-border-muted)"
        />

        <section
          style={{
            padding: 24,
            minHeight: 185,
            backgroundColor: 'var(--ms-color-bg-subtle)',
            color: 'var(--ms-color-text)',
          }}
        >
          <Stack gap={2}>
            <Badge tone="secondary">SECCIÓN INFERIOR</Badge>
            <p style={{ margin: 0, fontSize: 13, color: 'var(--ms-color-text-muted)' }}>
              Probá cambiar el patrón, el tamaño de los cubitos y el grosor del borde.
            </p>
          </Stack>
        </section>
      </div>
    </Stack>
  );
}
