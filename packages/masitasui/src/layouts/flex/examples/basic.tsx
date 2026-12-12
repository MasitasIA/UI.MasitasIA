import { Flex } from '../flex';
import { Badge } from '../../../core/badge/badge';

export default function FlexBasicExample() {
  return (
    <Flex align="center" justify="between" wrap="wrap" gap={3}>
      <strong>Inventario</strong>
      <Flex gap={2} align="center">
        <Badge tone="primary">12 ítems</Badge>
        <Badge tone="accent">240 monedas</Badge>
      </Flex>
    </Flex>
  );
}
