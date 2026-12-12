import { PIXEL_ICONS, PixelIcon, type PixelIconName } from '../pixel-icon';

const names = Object.keys(PIXEL_ICONS) as PixelIconName[];

export default function PixelIconGalleryExample() {
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(96px, 1fr))',
        gap: 10,
      }}
    >
      {names.map((name) => (
        <div
          key={name}
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 6,
            padding: 10,
            border: '2px solid var(--ms-color-border-muted)',
            background: 'var(--ms-color-surface)',
          }}
        >
          <PixelIcon name={name} size={22} />
          <code style={{ fontSize: 11 }}>{name}</code>
        </div>
      ))}
    </div>
  );
}
