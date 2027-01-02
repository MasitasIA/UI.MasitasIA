import { Button, Flex, Stack } from 'masitasui';
import { PixelCursorFollower } from '../pixel-cursor-follower';

export default function BasicPixelCursorFollower() {
  return (
    <PixelCursorFollower
      variant="ring"
      size={26}
      lag={0.18}
      style={{
        minHeight: 190,
        padding: 24,
        border: 'var(--ms-border-width) solid var(--ms-color-border)',
        background: 'var(--ms-color-surface)',
        display: 'grid',
        placeItems: 'center',
      }}
    >
      <Stack gap={3} align="center">
        <span style={{ fontSize: 13, color: 'var(--ms-color-text-muted)' }}>
          Pasá el cursor sobre los botones para ver el escalado automático.
        </span>
        <Flex gap={2} wrap="wrap">
          <Button size="sm">Botón primario</Button>
          <Button size="sm" variant="outline">
            Botón secundario
          </Button>
        </Flex>
      </Stack>
    </PixelCursorFollower>
  );
}
