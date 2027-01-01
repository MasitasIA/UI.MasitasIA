import { PixelIcon } from '../../pixel-icon/pixel-icon';
import { PixelFrame } from '../pixel-frame';

export default function PixelFrameBasicExample() {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, alignItems: 'center' }}>
      <PixelFrame corners="sharp" padding="sm">
        sharp
      </PixelFrame>
      <PixelFrame corners="pixel" padding="sm">
        pixel
      </PixelFrame>
      <PixelFrame corners="pixel-lg" padding="sm">
        pixel-lg
      </PixelFrame>
      <PixelFrame corners="pixel-xl" padding="sm">
        pixel-xl
      </PixelFrame>
      <PixelFrame corners="pill" padding="sm" tone="primary">
        cápsula pill
      </PixelFrame>
      <PixelFrame corners="circle" size={76} padding="none" tone="secondary">
        <PixelIcon name="star" size={24} />
      </PixelFrame>
    </div>
  );
}
