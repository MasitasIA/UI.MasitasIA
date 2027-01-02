import { PixelImage } from '../pixel-image';

const SAMPLE_SCENE =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 90" shape-rendering="crispEdges"><rect width="160" height="90" fill="#2e4cb5"/><rect y="54" width="160" height="36" fill="#157c5b"/><rect x="18" y="14" width="18" height="18" fill="#ffd93f"/><rect x="52" y="34" width="44" height="20" fill="#c92a4b"/><rect x="64" y="24" width="20" height="10" fill="#ff8da1"/><rect x="114" y="40" width="28" height="14" fill="#e39539"/></svg>',
  );

export default function BasicPixelImage() {
  return (
    <div style={{ maxWidth: 420, width: '100%' }}>
      <PixelImage
        src={SAMPLE_SCENE}
        alt="Paisaje pixel art de ejemplo"
        aspectRatio="16/9"
        pixelated
        zoomable
        corners="pixel"
        caption="Hacé clic en la lupa para abrir la vista ampliada."
      />
    </div>
  );
}
