import { Button, Flex } from 'masitasui';
import { PixelCursorMagnet } from '../pixel-cursor-magnet';

export default function BasicPixelCursorMagnet() {
  return (
    <Flex gap={4} wrap="wrap" align="center" justify="center" style={{ padding: 16 }}>
      <PixelCursorMagnet strength={0.4} maxOffset={16}>
        <Button variant="primary">Botón magnético</Button>
      </PixelCursorMagnet>
      <PixelCursorMagnet strength={0.35} maxOffset={14}>
        <Button variant="secondary">Explorar</Button>
      </PixelCursorMagnet>
    </Flex>
  );
}
