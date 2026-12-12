import { PixelBackground } from '../pixel-background';

export default function PixelBackgroundBasicExample() {
  return (
    <PixelBackground
      variant="grid"
      animated
      style={{
        padding: 36,
        border: '2px solid var(--ms-color-border)',
        textAlign: 'center',
        fontFamily: 'var(--ms-font-display)',
      }}
    >
      MASITAS.UI — PIXEL GRID
    </PixelBackground>
  );
}
