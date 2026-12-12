import { useState } from 'react';
import { Modal } from '../modal';
import { Button } from '../../button/button';

export default function ModalBasicExample() {
  const [open, setOpen] = useState(false);

  return (
    <div>
      <Button onClick={() => setOpen(true)}>Abrir Modal</Button>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Configuración de ranura"
        description="Elegí las opciones de exportación para tu partida."
        footer={
          <>
            <Button variant="ghost" size="sm" onClick={() => setOpen(false)}>
              Cancelar
            </Button>
            <Button size="sm" onClick={() => setOpen(false)}>
              Guardar
            </Button>
          </>
        }
      >
        Todos los progresos se guardarán localmente en formato JSON.
      </Modal>
    </div>
  );
}
