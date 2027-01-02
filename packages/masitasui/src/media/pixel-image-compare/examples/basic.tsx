import { PixelImageCompare } from '../pixel-image-compare';

const DAY_IMG =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 90" shape-rendering="crispEdges"><rect width="160" height="90" fill="#84a5ff"/><rect y="56" width="160" height="34" fill="#2dbe8c"/><rect x="122" y="14" width="18" height="18" fill="#ffd93f"/><rect x="44" y="34" width="44" height="22" fill="#e83a5c"/></svg>',
  );

const NIGHT_IMG =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 90" shape-rendering="crispEdges"><rect width="160" height="90" fill="#10193b"/><rect y="56" width="160" height="34" fill="#0c4433"/><rect x="122" y="14" width="16" height="16" fill="#fff3b8"/><rect x="44" y="34" width="44" height="22" fill="#78172d"/><rect x="54" y="42" width="8" height="8" fill="#ffd93f"/></svg>',
  );

export default function BasicPixelImageCompare() {
  return (
    <div style={{ maxWidth: 460, width: '100%' }}>
      <PixelImageCompare
        beforeSrc={DAY_IMG}
        afterSrc={NIGHT_IMG}
        beforeLabel="MODO DÍA"
        afterLabel="MODO NOCHE"
        pixelated
        corners="pixel"
      />
    </div>
  );
}
