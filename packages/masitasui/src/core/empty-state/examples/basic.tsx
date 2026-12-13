import { Button } from '../../button/button';
import { PixelIcon } from '../../../pixel-art/pixel-icon/pixel-icon';
import { EmptyState } from '../empty-state';

export default function EmptyStateBasicExample() {
  return (
    <EmptyState
      tone="primary"
      icon={<PixelIcon name="search" size={24} />}
      title="No encontramos resultados"
      description="Probá ajustar los filtros o creá un nuevo registro desde cero."
      action={<Button size="sm">Crear elemento</Button>}
      secondaryAction={
        <Button size="sm" variant="outline">
          Limpiar filtros
        </Button>
      }
    />
  );
}
