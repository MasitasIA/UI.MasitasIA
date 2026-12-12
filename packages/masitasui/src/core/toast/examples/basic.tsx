import { ToastProvider, useToast } from '../toast';
import { Button } from '../../button/button';

function TriggerButtons() {
  const { toast } = useToast();
  return (
    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
      <Button
        size="sm"
        onClick={() =>
          toast({
            tone: 'success',
            title: 'Componente copiado',
            description: 'Se instaló button en src/components/masitas.',
          })
        }
      >
        Mostrar éxito
      </Button>
      <Button
        size="sm"
        variant="secondary"
        onClick={() =>
          toast({
            tone: 'warning',
            title: 'Batería baja',
            description: 'Guardá tu partida pronto.',
          })
        }
      >
        Mostrar aviso
      </Button>
    </div>
  );
}

export default function ToastBasicExample() {
  return (
    <ToastProvider>
      <TriggerButtons />
    </ToastProvider>
  );
}
