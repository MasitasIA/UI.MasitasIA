import { useState } from 'react';
import {
  Badge,
  Button,
  Container,
  MasitasProvider,
  PixelCard,
  PixelIcon,
  Stack,
} from '@masitasia/ui';

export function App() {
  const [clicks, setClicks] = useState(0);

  return (
    <MasitasProvider defaultTheme="system">
      <Container size="md" style={{ paddingBlock: 32 }}>
        <Stack gap={4}>
          <Badge tone="primary">VITE INTEGRATION</Badge>
          <PixelCard
            title="MasitasUI en Vite"
            subtitle={`Clicks registrados: ${clicks}`}
            rarity="epic"
            footer={
              <Button
                leftIcon={<PixelIcon name="sparkles" size={14} />}
                onClick={() => setClicks((c) => c + 1)}
              >
                Probar interacción
              </Button>
            }
          />
        </Stack>
      </Container>
    </MasitasProvider>
  );
}
