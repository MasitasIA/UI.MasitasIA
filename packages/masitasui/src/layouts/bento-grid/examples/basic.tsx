import { BentoGrid, BentoItem } from '../bento-grid';
import { PixelIcon } from '../../../pixel-art/pixel-icon/pixel-icon';

export default function BentoGridBasicExample() {
  return (
    <BentoGrid columns={3}>
      <BentoItem
        colSpan={2}
        eyebrow="CLI + REGISTRY"
        title="Instalá solo lo que usás"
        description="Cada componente copia su código fuente limpio a tu proyecto."
        icon={<PixelIcon name="terminal" size={20} />}
      />
      <BentoItem
        eyebrow="0 KB EXTRA"
        title="CSS Puro"
        description="Variables --ms-* dentro de @layer masitas."
        tone="primary"
        icon={<PixelIcon name="sparkles" size={20} />}
      />
    </BentoGrid>
  );
}
