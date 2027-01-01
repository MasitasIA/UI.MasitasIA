import { useState } from 'react';
import { Badge } from '../../../core/badge/badge';
import { Slider } from '../../../core/slider/slider';
import { Flex } from '../../../layouts/flex/flex';
import { Stack } from '../../../layouts/stack/stack';
import { PixelDissolve } from '../pixel-dissolve';

export default function BasicPixelDissolveExample() {
  const [pixelSize, setPixelSize] = useState(12);
  const [borderWidth, setBorderWidth] = useState(1);
  const [scrollSpeed, setScrollSpeed] = useState(1.8);

  return (
    <Stack gap={3}>
      <Flex gap={4} wrap="wrap">
        <div style={{ flex: '1 1 180px' }}>
          <Slider
            label={`Tamaño de cubitos (${pixelSize}px)`}
            min={6}
            max={24}
            step={2}
            value={pixelSize}
            onValueChange={setPixelSize}
          />
        </div>
        <div style={{ flex: '1 1 150px' }}>
          <Slider
            label={`Grosor de borde (${borderWidth}px)`}
            min={0}
            max={5}
            step={1}
            value={borderWidth}
            onValueChange={setBorderWidth}
          />
        </div>
        <div style={{ flex: '1 1 150px' }}>
          <Slider
            label={`Velocidad scroll (${scrollSpeed.toFixed(1)}x)`}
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
            <Badge tone="primary">SECCIÓN SUPERIOR · BAYER 4×4</Badge>
            <p style={{ margin: 0, fontSize: 13, color: 'var(--ms-color-text-muted)' }}>
              Bajá con el scroll para ver el tramado ordenado Bayer entre ambas secciones con
              detección automática de colores.
            </p>
          </Stack>
        </section>

        <PixelDissolve
          mode="divider"
          height={84}
          matrix="4x4"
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
              Tramado Bayer limpio, formal y adaptable a modo claro y oscuro.
            </p>
          </Stack>
        </section>
      </div>
    </Stack>
  );
}
