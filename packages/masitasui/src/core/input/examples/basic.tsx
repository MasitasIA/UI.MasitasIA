import { Input } from '../input';
import { PixelIcon } from '../../../pixel-art/pixel-icon/pixel-icon';

export default function InputBasicExample() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10, maxWidth: 360 }}>
      <Input
        aria-label="Buscar en catálogo"
        placeholder="Buscar en catálogo…"
        leftAddon={<PixelIcon name="search" size={16} />}
      />
      <Input aria-label="Código promocional" placeholder="MASITAS-2026" size="sm" />
    </div>
  );
}
