import { StatCard } from '../stat-card';
import { PixelIcon } from '../../../pixel-art/pixel-icon/pixel-icon';

export default function StatCardBasicExample() {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 14 }}>
      <StatCard
        label="USUARIOS ACTIVOS"
        value="14.820"
        delta="+18%"
        trend="up"
        hint="vs. mes anterior"
        icon={<PixelIcon name="user" size={18} />}
      />
      <StatCard
        label="TIEMPO DE RESPUESTA"
        value="42 ms"
        delta="-6 ms"
        trend="up"
        hint="p95 global"
        icon={<PixelIcon name="sparkles" size={18} />}
      />
    </div>
  );
}
