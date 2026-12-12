import { PixelPanel } from '../pixel-panel';

export default function PixelPanelBasicExample() {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16 }}>
      <PixelPanel notched rivets>
        <strong>Escalonado + remaches</strong>
        <p style={{ margin: '6px 0 0', fontSize: 14 }}>Ideal para paneles destacados.</p>
      </PixelPanel>
      <PixelPanel tone="sunken" shadow="none">
        <strong>Sunken</strong>
        <p style={{ margin: '6px 0 0', fontSize: 14 }}>Para consolas, logs o código.</p>
      </PixelPanel>
    </div>
  );
}
