import { useState } from 'react';
import { Dialog } from '../dialog';
import { Button } from '../../button/button';

export default function DialogBasicExample() {
  const [open, setOpen] = useState(false);
  const [deleted, setDeleted] = useState(false);

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
      <Button variant="danger" size="sm" onClick={() => setOpen(true)}>
        Borrar partida
      </Button>
      {deleted && <span style={{ fontSize: 13 }}>Partida eliminada.</span>}
      <Dialog
        open={open}
        tone="danger"
        title="¿Eliminar partida guardada?"
        description="Esta acción no se puede deshacer."
        confirmLabel="Sí, eliminar"
        onClose={() => setOpen(false)}
        onConfirm={() => {
          setDeleted(true);
          setOpen(false);
        }}
      />
    </div>
  );
}
