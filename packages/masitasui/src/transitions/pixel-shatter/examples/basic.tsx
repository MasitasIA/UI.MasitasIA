import { useState } from 'react';
import { Badge } from '../../../core/badge/badge';
import { Slider } from '../../../core/slider/slider';
import { Flex } from '../../../layouts/flex/flex';
import { Stack } from '../../../layouts/stack/stack';
import { PixelShatter } from '../pixel-shatter';

export default function BasicPixelShatterExample() {
  const [pixelSize, setPixelSize] = useState(14);
  const [borderWidth, setBorderWidth] = useState(2);
  const [scrollSpeed, setScrollSpeed] = useState(1.8);

  return (
    <Stack gap={3}>
      <Flex gap={4} wrap="wrap">
        <div style={{ flex: '1 1 180px' }}>
          <Slider
            label={`Tamaño de cubitos (${pixelSize}px)`}
            min={6}
            max={28}
            step={2}
            value={pixelSize}
            onValueChange={setPixelSize}
          />
        </div>
        <div style={{ flex: '1 1 150px' }}>
          <Slider
            label={`Grosor de borde (${borderWidth}px)`}
            min={0}
            max={6}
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
          height: 280,
          overflowY: 'auto',
          border: 'var(--ms-border-width) solid var(--ms-color-border)',
        }}
      >
        <section
          style={{
            padding: 24,
            minHeight: 190,
            backgroundColor: 'var(--ms-color-surface)',
            color: 'var(--ms-color-text)',
          }}
        >
          <Stack gap={2}>
            <Badge tone="primary">SECCIÓN SUPERIOR</Badge>
            <h3 style={{ margin: 0, fontFamily: 'var(--ms-font-display)', fontSize: 16 }}>
              Hero SaaS limpio
            </h3>
            <p style={{ margin: 0, fontSize: 13, color: 'var(--ms-color-text-muted)' }}>
              Bajá con el scroll: el separador detecta automáticamente el color de esta sección y el
              de la siguiente.
            </p>
          </Stack>
        </section>

        <PixelShatter
          mode="divider"
          height={84}
          pixelSize={pixelSize}
          borderWidth={borderWidth}
          scrollSpeed={scrollSpeed}
          borderColor="var(--ms-color-border)"
        />

        <section
          style={{
            padding: 24,
            minHeight: 200,
            backgroundColor: 'var(--ms-color-bg-subtle)',
            color: 'var(--ms-color-text)',
          }}
        >
          <Stack gap={2}>
            <Badge tone="secondary">SECCIÓN INFERIOR</Badge>
            <h3 style={{ margin: 0, fontFamily: 'var(--ms-font-display)', fontSize: 16 }}>
              Contenido y analítica
            </h3>
            <p style={{ margin: 0, fontSize: 13, color: 'var(--ms-color-text-muted)' }}>
              Transición formal basada en cubitos alineados a grilla, sin hilos ni partículas sueltas.
            </p>
          </Stack>
        </section>
      </div>
    </Stack>
  );
}
