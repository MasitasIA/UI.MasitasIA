import { DropdownItem, DropdownMenu, DropdownSeparator } from '../dropdown-menu';
import { PixelIcon } from '../../../pixel-art/pixel-icon/pixel-icon';

export default function DropdownMenuBasicExample() {
  return (
    <DropdownMenu trigger="Acciones">
      <DropdownItem icon={<PixelIcon name="copy" size={14} />} shortcut="Ctrl+C">
        Duplicar ranura
      </DropdownItem>
      <DropdownItem icon={<PixelIcon name="settings" size={14} />}>
        Preferencias
      </DropdownItem>
      <DropdownSeparator />
      <DropdownItem tone="danger" icon={<PixelIcon name="trash" size={14} />}>
        Eliminar
      </DropdownItem>
    </DropdownMenu>
  );
}
