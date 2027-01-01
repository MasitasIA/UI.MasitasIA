import { useState } from 'react';
import { PixelInventory, type PixelInventoryItem } from '../pixel-inventory';

export default function PixelInventoryAdvancedExample() {
  const [items, setItems] = useState<Array<PixelInventoryItem | null>>([
    {
      id: 'potion-hp',
      name: 'Poción Roja',
      description: 'Arrastrá una sobre otra para apilar (máx. 5).',
      category: 'consumable',
      quantity: 3,
      maxStack: 5,
      stackable: true,
      rarity: 'common',
      icon: 'heart',
    },
    {
      id: 'potion-hp',
      name: 'Poción Roja',
      description: 'Arrastrá una sobre otra para apilar (máx. 5).',
      category: 'consumable',
      quantity: 4,
      maxStack: 5,
      stackable: true,
      rarity: 'common',
      icon: 'heart',
    },
    {
      id: 'blade',
      name: 'Hoja de Cuarzo',
      description: 'Arma equipable en la ranura principal.',
      category: 'weapon',
      rarity: 'mythic',
      icon: 'sparkles',
    },
    {
      id: 'key',
      name: 'Llave Maestra',
      description: 'Objeto clave bloqueado.',
      rarity: 'legendary',
      icon: 'star',
      locked: true,
    },
    null,
    null,
    null,
    null,
  ]);

  return (
    <PixelInventory
      title="MOCHILA + EQUIPO"
      items={items}
      onItemsChange={setItems}
      rows={2}
      columns={4}
      allowDragAndDrop
      allowRemove
      equipmentSlots={[
        { id: 'main-hand', label: 'Arma', acceptCategory: 'weapon' },
        { id: 'quick-item', label: 'Rápido', acceptCategory: 'consumable' },
      ]}
      slotSpecs={{
        6: { label: 'SOLO ARMA', acceptCategory: 'weapon' },
        7: { label: 'SELLADO', locked: true },
      }}
      customRarities={{
        mythic: {
          label: 'Mítico',
          borderColor: 'var(--ms-color-accent)',
          backgroundColor: 'var(--ms-color-accent-subtle)',
          textColor: 'var(--ms-color-accent-text)',
        },
      }}
    />
  );
}
