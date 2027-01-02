import { PixelGallery } from '../pixel-gallery';

const makeArt = (bg: string, fg: string, accent: string) =>
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 90" shape-rendering="crispEdges"><rect width="120" height="90" fill="${bg}"/><rect x="16" y="46" width="88" height="44" fill="${fg}"/><rect x="44" y="18" width="24" height="24" fill="${accent}"/></svg>`,
  );

const ITEMS = [
  { id: '1', src: makeArt('#2e4cb5', '#157c5b', '#ffd93f'), alt: 'Colina amanecer', caption: 'Escena 01 — Amanecer pixelado' },
  { id: '2', src: makeArt('#6f3bbf', '#2f1b14', '#ff5c7a'), alt: 'Atardecer uva', caption: 'Escena 02 — Atardecer en tonos uva' },
  { id: '3', src: makeArt('#10193b', '#0c4433', '#55d6a6'), alt: 'Noche menta', caption: 'Escena 03 — Bosque nocturno' },
];

export default function BasicPixelGallery() {
  return <PixelGallery items={ITEMS} columns={3} pixelated corners="pixel" />;
}
