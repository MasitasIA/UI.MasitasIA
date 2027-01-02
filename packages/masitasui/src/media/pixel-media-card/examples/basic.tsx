import { Badge, Button } from 'masitasui';
import { PixelMediaCard } from '../pixel-media-card';

const THUMB =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 100" shape-rendering="crispEdges"><rect width="160" height="100" fill="#6f3bbf"/><rect y="62" width="160" height="38" fill="#2f1b14"/><rect x="56" y="24" width="48" height="38" fill="#ff5c7a"/><rect x="68" y="34" width="24" height="18" fill="#ffd93f"/></svg>',
  );

export default function BasicPixelMediaCard() {
  return (
    <PixelMediaCard
      orientation="horizontal"
      corners="pixel"
      media={
        <img
          src={THUMB}
          alt="Ilustración editorial pixel art"
          style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block', imageRendering: 'pixelated' }}
        />
      }
      eyebrow="GUÍA DE DISEÑO"
      title="Cómo combinar Silkscreen y Quicksand"
      description="Patrones prácticos para mantener jerarquía visual retro sin sacrificar lectura en artículos largos."
      tags={
        <>
          <Badge tone="primary">Tipografía</Badge>
          <Badge tone="accent">5 min</Badge>
        </>
      }
      meta="Por MasitasIA · Ene 2027"
      actions={<Button size="sm">Leer artículo</Button>}
    />
  );
}
