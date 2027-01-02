import { Badge, Stack } from 'masitasui';
import { PixelCursorTrail } from '../pixel-cursor-trail';

export default function BasicPixelCursorTrail() {
  return (
    <PixelCursorTrail
      pixelSize={7}
      shape="square"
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
        <Badge tone="primary">MOVÉ EL CURSOR AQUÍ</Badge>
        <span style={{ fontSize: 13, color: 'var(--ms-color-text-muted)' }}>
          La estela de píxeles sigue tu puntero usando los tokens del tema activo.
        </span>
      </Stack>
    </PixelCursorTrail>
  );
}
