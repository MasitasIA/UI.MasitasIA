import { PixelIcon } from '../../pixel-icon/pixel-icon';
import { PixelFrame } from '../pixel-frame';

export default function PixelFrameAdvancedExample() {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, alignItems: 'center' }}>
      <PixelFrame corners="pixel-xl" borderStyle="solid">
        Solid
      </PixelFrame>
      <PixelFrame corners="pixel-xl" borderStyle="bevel" tone="primary">
        Bevel 3D
      </PixelFrame>
      <PixelFrame corners="pixel-lg" borderStyle="double">
        Double RPG
      </PixelFrame>
      <PixelFrame corners="pixel-lg" borderStyle="dashed">
        Dashed
      </PixelFrame>
      <PixelFrame corners="circle" borderStyle="bevel" tone="accent" size={84} padding="none">
        <PixelIcon name="sparkles" size={26} />
      </PixelFrame>
      <PixelFrame corners="pill" borderStyle="none" tone="subtle" padding="sm" shadow={false}>
        Sin borde
      </PixelFrame>
    </div>
  );
}
