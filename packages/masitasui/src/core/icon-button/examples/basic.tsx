import { IconButton } from '../icon-button';
import { PixelIcon } from '../../../pixel-art/pixel-icon/pixel-icon';

export default function IconButtonBasicExample() {
  return (
    <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
      <IconButton label="Buscar" icon={<PixelIcon name="search" />} variant="primary" />
      <IconButton label="Ajustes" icon={<PixelIcon name="settings" />} variant="outline" />
      <IconButton label="Favorito" icon={<PixelIcon name="heart" />} variant="secondary" />
      <IconButton label="Eliminar" icon={<PixelIcon name="trash" />} variant="danger" />
      <IconButton label="Cerrar" icon={<PixelIcon name="close" />} variant="ghost" />
    </div>
  );
}
