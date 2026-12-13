import { useState } from 'react';
import { PixelIcon } from '../../../pixel-art/pixel-icon/pixel-icon';
import { ContextMenu } from '../context-menu';

export default function ContextMenuBasicExample() {
  const [last, setLast] = useState('Hacé clic derecho en el recuadro (o Shift+F10)');

  return (
    <ContextMenu
      items={[
        {
          id: 'copy',
          label: 'Copiar',
          shortcut: 'Ctrl+C',
          icon: <PixelIcon name="copy" size={13} />,
          onSelect: () => setLast('Acción: Copiar'),
        },
        {
          id: 'inspect',
          label: 'Inspeccionar',
          shortcut: 'I',
          icon: <PixelIcon name="eye" size={13} />,
          onSelect: () => setLast('Acción: Inspeccionar'),
        },
        {
          id: 'disabled',
          label: 'Archivar (bloqueado)',
          disabled: true,
          onSelect: () => {},
        },
        {
          id: 'delete',
          label: 'Eliminar',
          shortcut: 'Del',
          danger: true,
          separatorBefore: true,
          icon: <PixelIcon name="trash" size={13} />,
          onSelect: () => setLast('Acción: Eliminar'),
        },
      ]}
    >
      <div
        style={{
          padding: 24,
          border: 'var(--ms-border-width) dashed var(--ms-color-border)',
          background: 'var(--ms-color-bg-subtle)',
          textAlign: 'center',
          fontSize: 14,
        }}
      >
        {last}
      </div>
    </ContextMenu>
  );
}
