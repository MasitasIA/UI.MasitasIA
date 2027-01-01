import { defineItem } from '../../../meta';

export default defineItem({
  name: 'tree-view',
  title: 'TreeView',
  category: 'core',
  description:
    'Árbol jerárquico colapsable con patrón WAI-ARIA tree, selección simple o múltiple, soporte de carga lazy de subárboles y navegación completa por teclado.',
  files: ['tree-view.tsx', 'tree-view.css'],
  api: [
    {
      name: 'TreeView',
      extends: 'div',
      props: [
        { name: 'nodes', type: 'readonly TreeNode[]', required: true, description: 'Nodos raíz del árbol.' },
        { name: 'multiple', type: 'boolean', default: 'false', description: 'Permite seleccionar varios nodos simultáneamente.' },
        { name: 'selectedIds', type: 'string[]', description: 'IDs seleccionados (modo controlado).' },
        { name: 'defaultSelectedIds', type: 'string[]', description: 'IDs seleccionados inicialmente.' },
        { name: 'onSelectedIdsChange', type: '(ids: string[]) => void', description: 'Callback al cambiar la selección.' },
        { name: 'expandedIds', type: 'string[]', description: 'IDs expandidos (modo controlado).' },
        { name: 'defaultExpandedIds', type: 'string[]', description: 'IDs expandidos inicialmente.' },
        { name: 'onExpandedIdsChange', type: '(ids: string[]) => void', description: 'Callback al expandir o colapsar.' },
        { name: 'onLoadChildren', type: '(node: TreeNode) => Promise<readonly TreeNode[]>', description: 'Cargador asíncrono bajo demanda para nodos con hasChildren.' },
        { name: 'label', type: 'string', default: "'Árbol de elementos'", description: 'Etiqueta accesible del árbol.' },
        {
          name: 'corners',
          type: "'sharp' | 'pixel' | 'pixel-lg' | 'pixel-xl' | 'pill' | 'circle'",
          description: 'Geometría pixel art de las esquinas.',
        },
        {
          name: 'borderStyle',
          type: "'solid' | 'bevel' | 'double' | 'dashed' | 'none'",
          description: 'Acabado visual del borde (sólido, bisel 3D, doble RPG, discontinuo o sin borde).',
        },
      ],
    },
  ],
  examples: [
    { name: 'basic', title: 'Explorador de archivos del proyecto' },
    { name: 'advanced', title: 'Selección múltiple y carga lazy asíncrona' },
  ],
  a11y: [
    'Implementa el patrón WAI-ARIA TreeView con role="tree", role="treeitem", role="group", aria-expanded, aria-selected y aria-level.',
    'Navegación roving tabindex con ArrowUp, ArrowDown, ArrowRight (expandir/entrar), ArrowLeft (colapsar/subir), Home, End, Enter y Espacio.',
    'Anuncia nodos cargando bajo demanda mediante role="status".',
  ],
  keywords: ['tree', 'hierarchy', 'files', 'explorer', 'folder', 'nested', 'lazy'],
});
