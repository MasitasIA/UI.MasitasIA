import { Badge, Flex, PixelFrame, PixelIcon } from 'masitasui';
import { PixelFloat } from '../pixel-float';

export default function BasicPixelFloat() {
  return (
    <Flex gap={5} wrap="wrap" align="center" justify="center" style={{ padding: 20 }}>
      <PixelFloat amplitude={6} duration={1.6}>
        <PixelFrame corners="circle" size={64} padding="none" tone="primary">
          <PixelIcon name="star" size={24} />
        </PixelFrame>
      </PixelFloat>
      <PixelFloat amplitude={8} duration={2}>
        <Badge tone="accent" variant="solid">
          ITEM LEGENDARIO
        </Badge>
      </PixelFloat>
    </Flex>
  );
}
