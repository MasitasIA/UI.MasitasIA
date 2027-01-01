'use client';

import { useState } from 'react';
import { Badge } from '../../badge/badge';
import { TreeView, type TreeNode } from '../tree-view';

const INITIAL_NODES: TreeNode[] = [
  {
    id: 'assets',
    label: 'Sprites y Paletas',
    icon: 'sparkles',
    badge: <Badge tone="info">Lazy</Badge>,
    hasChildren: true,
  },
  {
    id: 'audio',
    label: 'Efectos 8-bit',
    icon: 'star',
    children: [
      { id: 'sfx-jump', label: 'jump.wav' },
      { id: 'sfx-coin', label: 'coin.wav' },
      { id: 'sfx-lock', label: 'secret.wav (bloqueado)', disabled: true },
    ],
  },
];

export default function TreeViewAdvancedExample() {
  const [selected, setSelected] = useState<string[]>(['sfx-jump']);

  const handleLoadChildren = async (node: TreeNode): Promise<readonly TreeNode[]> => {
    await new Promise((r) => window.setTimeout(r, 250));
    if (node.id === 'assets') {
      return [
        { id: 'hero-sheet', label: 'hero-idle.png', icon: 'star' },
        { id: 'tileset', label: 'dungeon-16x16.png', icon: 'code' },
      ];
    }
    return [];
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10, width: '100%' }}>
      <TreeView
        multiple
        label="Explorador de recursos"
        nodes={INITIAL_NODES}
        defaultExpandedIds={['audio']}
        selectedIds={selected}
        onSelectedIdsChange={setSelected}
        onLoadChildren={handleLoadChildren}
      />
      <p style={{ margin: 0, fontSize: 12, opacity: 0.8 }}>
        Seleccionados ({selected.length}): {selected.join(', ') || 'ninguno'}
      </p>
    </div>
  );
}
