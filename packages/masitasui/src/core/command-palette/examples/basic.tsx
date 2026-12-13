import { useState } from 'react';
import { Button } from '../../button/button';
import { PixelIcon } from '../../../pixel-art/pixel-icon/pixel-icon';
import { CommandPalette } from '../command-palette';

export default function CommandPaletteBasicExample() {
  const [open, setOpen] = useState(false);
  const [lastAction, setLastAction] = useState('Ninguna');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10, alignItems: 'flex-start' }}>
      <Button
        size="sm"
        leftIcon={<PixelIcon name="search" size={14} />}
        onClick={() => setOpen(true)}
      >
        Abrir paleta de comandos
      </Button>
      <small style={{ fontFamily: 'var(--ms-font-mono)', color: 'var(--ms-color-text-muted)' }}>
        Último comando: {lastAction}
      </small>

      <CommandPalette
        open={open}
        onClose={() => setOpen(false)}
        items={[
          {
            id: 'new',
            group: 'Acciones',
            title: 'Nuevo proyecto',
            subtitle: 'Inicializa una plantilla MasitasUI',
            shortcut: 'N',
            onSelect: () => setLastAction('Nuevo proyecto'),
          },
          {
            id: 'theme',
            group: 'Acciones',
            title: 'Alternar tema',
            subtitle: 'Cambia entre modo claro y oscuro',
            shortcut: 'T',
            onSelect: () => setLastAction('Alternar tema'),
          },
          {
            id: 'docs',
            group: 'Navegación',
            title: 'Ir a documentación',
            subtitle: 'Abre la guía de componentes',
            onSelect: () => setLastAction('Ir a documentación'),
          },
        ]}
      />
    </div>
  );
}
