'use client';

import { useState } from 'react';
import {
  Alert,
  Badge,
  Button,
  Container,
  MasitasProvider,
  PixelCard,
  Stack,
} from '@masitasia/ui';

export default function HomePage() {
  const [count, setCount] = useState(0);

  return (
    <MasitasProvider defaultTheme="system">
      <Container size="md" style={{ paddingBlock: 32 }}>
        <Stack gap={4}>
          <Badge tone="secondary">NEXT.JS APP ROUTER</Badge>
          <Alert tone="success" title="SSR + Hidratación">
            Renderizado en Next.js App Router con componentes MasitasUI.
          </Alert>
          <PixelCard
            title="Contador interactivo"
            subtitle={`Valor actual: ${count}`}
            rarity="legendary"
            footer={<Button onClick={() => setCount((n) => n + 1)}>Incrementar</Button>}
          />
        </Stack>
      </Container>
    </MasitasProvider>
  );
}
