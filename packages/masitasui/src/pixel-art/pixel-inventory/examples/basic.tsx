import { useState } from 'react';
import { PixelInventory, type PixelInventoryItem } from '../pixel-inventory';

const INITIAL_ITEMS: PixelInventoryItem[] = [
  {
    id: 'potion',
    name: 'Poción de Frutilla',
    description: 'Recupera +50 HP al instante.',
    quantity: 4,
    rarity: 'common',
    icon: 'heart',
  },
  {
    id: 'star-gem',
    name: 'Gema Estelar',
    description: 'Aumenta la velocidad de compilación.',
    quantity: 2,
    rarity: 'rare',
    icon: 'star',
  },
  {
    id: 'sword',
    name: 'Teclado Mecánico +9',
    description: 'Equipado · +15 productividad.',
    rarity: 'epic',
    icon: 'terminal',
    equipped: true,
  },
  {
    id: 'crown',
    name: 'Masita Dorada',
    description: 'Reliquia legendaria de MasitasUI.',
    rarity: 'legendary',
    icon: 'sparkles',
  },
];

export default function PixelInventoryBasicExample() {
  const [log, setLog] = useState('Seleccioná una casilla para inspeccionar.');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <PixelInventory
        items={INITIAL_ITEMS}
        slots={8}
        columns={4}
        onUseItem={(item) => setLog(`Usaste: ${item.name}`)}
      />
      <small style={{ fontFamily: 'var(--ms-font-mono)', color: 'var(--ms-color-text-muted)' }}>
        {log}
      </small>
    </div>
  );
}
