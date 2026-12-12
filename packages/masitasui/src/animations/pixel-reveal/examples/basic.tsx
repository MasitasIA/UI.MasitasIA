import { PixelReveal } from '../pixel-reveal';
import { Badge } from '../../../core/badge/badge';

export default function PixelRevealBasicExample() {
  return (
    <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
      <PixelReveal delay={0}>
        <Badge tone="primary" variant="solid">
          UNO
        </Badge>
      </PixelReveal>
      <PixelReveal delay={120}>
        <Badge tone="secondary" variant="solid">
          DOS
        </Badge>
      </PixelReveal>
      <PixelReveal delay={240}>
        <Badge tone="accent" variant="solid">
          TRES
        </Badge>
      </PixelReveal>
    </div>
  );
}
