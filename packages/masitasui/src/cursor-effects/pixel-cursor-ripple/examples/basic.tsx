import { Badge, Stack } from 'masitasui';
import { PixelCursorRipple } from '../pixel-cursor-ripple';

export default function BasicPixelCursorRipple() {
  return (
    <PixelCursorRipple
      trigger="both"
      maxRadius={80}
      pixelSize={4}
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
        <Badge tone="secondary">MOVÉ O HACÉ CLIC</Badge>
        <span style={{ fontSize: 13, color: 'var(--ms-color-text-muted)' }}>
          Cada clic genera doble anillo escalonado y el movimiento emite pulsos suaves.
        </span>
      </Stack>
    </PixelCursorRipple>
  );
}
