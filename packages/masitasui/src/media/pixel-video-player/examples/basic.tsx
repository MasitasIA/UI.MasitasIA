import { PixelVideoPlayer } from '../pixel-video-player';

const POSTER_SVG =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 90" shape-rendering="crispEdges"><rect width="160" height="90" fill="#1e110c"/><rect x="16" y="16" width="128" height="58" fill="#2e4cb5"/><rect x="68" y="32" width="28" height="26" fill="#ff5c7a"/></svg>',
  );

export default function BasicPixelVideoPlayer() {
  return (
    <div style={{ maxWidth: 480, width: '100%' }}>
      <PixelVideoPlayer
        poster={POSTER_SVG}
        title="Tráiler MasitasUI v1.3"
        aspectRatio="16/9"
        corners="pixel"
      />
    </div>
  );
}
