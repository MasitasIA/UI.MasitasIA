import { createPixelIcon } from '../pixel-icon';

const CookieIcon = createPixelIcon(
  [
    '...#####...',
    '.#########.',
    '.##.#...##.',
    '####..#.###',
    '###...#####',
    '####.#..###',
    '.###...#.#.',
    '.#########.',
    '...#####...',
  ],
  'CookieIcon',
);

export default function CustomPixelIconExample() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
      <CookieIcon size={32} label="Masita con chips" style={{ color: 'var(--ms-color-secondary)' }} />
      <span>Icono definido en código con una matriz de 9×11.</span>
    </div>
  );
}
