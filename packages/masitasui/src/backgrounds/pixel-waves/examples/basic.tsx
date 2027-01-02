import { Badge, Stack } from 'masitasui';
import { PixelWaves } from '../pixel-waves';

export default function BasicPixelWaves() {
  return (
    <PixelWaves
      layers={3}
      pixelSize={6}
      speed={0.9}
      style={{
        minHeight: 190,
        padding: 24,
        border: 'var(--ms-border-width) solid var(--ms-color-border)',
        display: 'grid',
        placeItems: 'center',
      }}
    >
      <Stack gap={2} align="center">
        <Badge tone="secondary">PIXEL WAVES</Badge>
        <span style={{ fontSize: 13, color: 'var(--ms-color-text)' }}>
          Capas parallax escalonadas que cambian automáticamente con el tema.
        </span>
      </Stack>
    </PixelWaves>
  );
}
