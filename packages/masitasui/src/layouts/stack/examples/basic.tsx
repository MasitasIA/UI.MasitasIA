import { Stack } from '../stack';
import { Badge } from '../../../core/badge/badge';

export default function StackBasicExample() {
  return (
    <Stack gap={2} align="start">
      <Badge tone="primary">Paso 1 — Elegí tus componentes</Badge>
      <Badge tone="secondary">Paso 2 — Ejecutá npx masitasui add</Badge>
      <Badge tone="accent">Paso 3 — Personalizá el código en tu proyecto</Badge>
    </Stack>
  );
}
