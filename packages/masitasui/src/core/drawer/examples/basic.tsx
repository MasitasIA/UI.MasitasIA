import { useState } from 'react';
import { Button } from '../../button/button';
import { Flex } from '../../../layouts/flex/flex';
import { Drawer } from '../drawer';

export default function DrawerBasicExample() {
  const [side, setSide] = useState<'left' | 'right' | 'bottom' | null>(null);

  return (
    <Flex gap={2} wrap="wrap">
      <Button size="sm" onClick={() => setSide('left')}>
        Abrir izquierda
      </Button>
      <Button size="sm" variant="secondary" onClick={() => setSide('right')}>
        Abrir derecha
      </Button>
      <Button size="sm" variant="outline" onClick={() => setSide('bottom')}>
        Abrir abajo
      </Button>

      <Drawer
        open={side !== null}
        side={side ?? 'right'}
        onClose={() => setSide(null)}
        title="Panel lateral MasitasUI"
        description="Navegación, filtros o detalles sin perder el contexto."
        footer={
          <Button size="sm" onClick={() => setSide(null)}>
            Cerrar
          </Button>
        }
      >
        <p style={{ margin: 0, fontSize: 14 }}>
          Construido sobre <code>&lt;dialog&gt;.showModal()</code> con soporte nativo de Escape y
          foco accesible.
        </p>
      </Drawer>
    </Flex>
  );
}
