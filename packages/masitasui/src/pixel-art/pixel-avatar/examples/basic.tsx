import { PixelAvatar } from '../pixel-avatar';

export default function PixelAvatarBasicExample() {
  return (
    <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
      {['masitasia', 'dulce', 'frutilla', 'menta', 'arcade', 'choco'].map((seed) => (
        <PixelAvatar key={seed} seed={seed} size={48} />
      ))}
    </div>
  );
}
