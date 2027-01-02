import { Badge, Stack } from 'masitasui';
import { PixelGridPattern } from '../pixel-grid-pattern';

export default function BasicPixelGridPattern() {
  return (
    <PixelGridPattern
      variant="cross"
      cellSize={24}
      interactive
      style={{
        minHeight: 190,
        padding: 24,
        border: 'var(--ms-border-width) solid var(--ms-color-border)',
        display: 'grid',
        placeItems: 'center',
      }}
    >
      <Stack gap={2} align="center">
        <Badge tone="primary">TRAMA SVG INTERACTIVA</Badge>
        <span style={{ fontSize: 13, color: 'var(--ms-color-text-muted)' }}>
          Mové el cursor para iluminar las intersecciones de la grilla.
        </span>
      </Stack>
    </PixelGridPattern>
  );
}
