import { CRTScanlines } from '../crt-scanlines';
import { PixelPanel } from '../../../layouts/pixel-panel/pixel-panel';

export default function CRTScanlinesBasicExample() {
  return (
    <CRTScanlines intensity="medium">
      <PixelPanel tone="sunken">
        <strong style={{ fontFamily: 'var(--ms-font-display)' }}>SEÑAL CANAL 03 — ACTIVA</strong>
      </PixelPanel>
    </CRTScanlines>
  );
}
