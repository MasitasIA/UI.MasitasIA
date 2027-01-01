'use client';

import { useMemo, useState } from 'react';
import { Badge } from '../../badge/badge';
import { Button } from '../../button/button';
import { Switch } from '../../switch/switch';
import {
  CommandPalette,
  CommandPaletteProvider,
  useRegisterCommands,
  type CommandPaletteItem,
} from '../command-palette';

function EditorPluginCommands({ onLog }: { onLog: (msg: string) => void }) {
  const dynamicCommands = useMemo<CommandPaletteItem[]>(
    () => [
      {
        id: 'sprite-export',
        title: 'Exportar hoja de sprites',
        subtitle: 'Comando registrado dinámicamente por el módulo de edición',
        group: 'Módulo Sprite Editor',
        shortcut: 'Ctrl+Shift+E',
        badge: <Badge tone="primary">Plugin</Badge>,
        onSelect: () => onLog('Ejecutado: Exportar hoja de sprites'),
      },
      {
        id: 'sprite-grid',
        title: 'Alternar grilla de 16×16 px',
        group: 'Módulo Sprite Editor',
        shortcut: 'Alt+G',
        onSelect: () => onLog('Ejecutado: Alternar grilla 16×16'),
      },
    ],
    [onLog],
  );

  useRegisterCommands(dynamicCommands);
  return null;
}

export default function CommandPaletteAdvancedExample() {
  const [open, setOpen] = useState(false);
  const [pluginActive, setPluginActive] = useState(true);
  const [lastAction, setLastAction] = useState('Aún no ejecutaste ningún comando.');

  const baseItems = useMemo<CommandPaletteItem[]>(
    () => [
      {
        id: 'new-file',
        title: 'Crear nuevo componente',
        subtitle: 'Genera plantilla TSX + CSS + meta',
        group: 'Proyecto',
        shortcut: 'Alt+N',
        onSelect: () => setLastAction('Ejecutado: Crear nuevo componente'),
      },
      {
        id: 'run-doctor',
        title: 'Ejecutar diagnóstico del registry',
        subtitle: 'npx masitasui doctor',
        group: 'CLI',
        shortcut: 'Alt+D',
        onSelect: () => setLastAction('Ejecutado: Diagnóstico CLI'),
      },
      {
        id: 'theme-switch',
        title: 'Cambiar modo de color',
        group: 'Preferencias',
        shortcut: 'Alt+T',
        onSelect: () => setLastAction('Ejecutado: Cambiar modo de color'),
      },
    ],
    [],
  );

  return (
    <CommandPaletteProvider>
      {pluginActive && <EditorPluginCommands onLog={setLastAction} />}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, alignItems: 'flex-start' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center' }}>
          <Button onClick={() => setOpen(true)}>Abrir paleta avanzada</Button>
          <Switch
            checked={pluginActive}
            onChange={(e) => setPluginActive(e.target.checked)}
            label="Módulo dinámico activo"
          />
        </div>
        <p style={{ margin: 0, fontSize: 12, opacity: 0.8 }}>{lastAction}</p>

        <CommandPalette
          open={open}
          onClose={() => setOpen(false)}
          items={baseItems}
          enableRecent
          defaultRecentIds={['run-doctor']}
          groupOrder={['Módulo Sprite Editor', 'Proyecto', 'CLI', 'Preferencias']}
          renderGroupHeader={(group) => `▣ ${group}`}
        />
      </div>
    </CommandPaletteProvider>
  );
}
