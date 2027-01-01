import { TreeView, type TreeNode } from '../tree-view';

const PROJECT_TREE: TreeNode[] = [
  {
    id: 'src',
    label: 'src',
    icon: 'code',
    children: [
      {
        id: 'components',
        label: 'components',
        children: [
          { id: 'button', label: 'button.tsx', icon: 'sparkles' },
          { id: 'tree', label: 'tree-view.tsx', icon: 'sparkles' },
        ],
      },
      { id: 'tokens', label: 'tokens.css', icon: 'settings' },
    ],
  },
  { id: 'masitas-json', label: 'masitas.json', icon: 'terminal' },
];

export default function TreeViewBasicExample() {
  return (
    <TreeView
      label="Estructura del proyecto"
      nodes={PROJECT_TREE}
      defaultExpandedIds={['src', 'components']}
      defaultSelectedIds={['tree']}
    />
  );
}
