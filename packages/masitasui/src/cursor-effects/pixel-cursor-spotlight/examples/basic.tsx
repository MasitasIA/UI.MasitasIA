import { Badge, Stack } from 'masitasui';
import { PixelCursorSpotlight } from '../pixel-cursor-spotlight';

export default function BasicPixelCursorSpotlight() {
  return (
    <PixelCursorSpotlight
      pattern="dither"
      radius={140}
      pixelSize={8}
      style={{
        minHeight: 190,
        padding: 24,
        border: 'var(--ms-border-width) solid var(--ms-color-border)',
        background: 'var(--ms-color-surface)',
        display: 'grid',
        placeItems: 'center',
      }}
    >
      <Stack gap={2} align="center">
        <Badge tone="accent">SPOTLIGHT BAYER 4×4</Badge>
        <span style={{ fontSize: 13, color: 'var(--ms-color-text-muted)' }}>
          Deslizá el cursor para iluminar el fondo con tramado escalonado.
        </span>
      </Stack>
    </PixelCursorSpotlight>
  );
}
