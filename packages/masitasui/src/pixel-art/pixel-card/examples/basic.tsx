import { PixelCard } from '../pixel-card';
import { PixelIcon } from '../../pixel-icon/pixel-icon';

export default function PixelCardBasicExample() {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16 }}>
      <PixelCard
        rarity="epic"
        badge="ÉPICO"
        title="Pepas de Frutilla"
        subtitle="Restaura foco instantáneamente"
        artwork={<PixelIcon name="heart" size={40} />}
      />
      <PixelCard
        rarity="legendary"
        badge="LEGENDARIO"
        title="Cañoncito Dorado"
        subtitle="Velocidad +40% en producción"
        artwork={<PixelIcon name="star" size={40} />}
      />
    </div>
  );
}
