'use client';

import {
  useCallback,
  useMemo,
  useRef,
  useState,
  type HTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import { cornerClasses, type CornerStyle, type PixelBorderStyle } from '../../lib/corners';
import { cx } from '../../lib/cx';
import { useControllableState } from '../../lib/use-controllable-state';
import { PixelIcon, type PixelIconName } from '../../pixel-art/pixel-icon/pixel-icon';
import './tree-view.css';

export interface TreeNode {
  id: string;
  label: string;
  icon?: PixelIconName | ReactNode;
  badge?: ReactNode;
  disabled?: boolean;
  /** Indica que el nodo tiene hijos cargables bajo demanda aunque `children` aún esté vacío. */
  hasChildren?: boolean;
  children?: readonly TreeNode[];
}

export interface TreeViewProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onSelect'> {
  nodes: readonly TreeNode[];
  /** Permite seleccionar múltiples nodos simultáneamente. */
  multiple?: boolean;
  /** IDs seleccionados en modo controlado. */
  selectedIds?: string[];
  /** IDs seleccionados inicialmente en modo no controlado. */
  defaultSelectedIds?: string[];
  onSelectedIdsChange?: (ids: string[]) => void;
  /** IDs expandidos en modo controlado. */
  expandedIds?: string[];
  /** IDs expandidos inicialmente en modo no controlado. */
  defaultExpandedIds?: string[];
  onExpandedIdsChange?: (ids: string[]) => void;
  /** Callback asíncrono para cargar hijos lazy al expandir un nodo con `hasChildren`. */
  onLoadChildren?: (node: TreeNode) => Promise<readonly TreeNode[]>;
  corners?: CornerStyle;
  borderStyle?: PixelBorderStyle;
  /** Etiqueta accesible para el árbol (`aria-label`). */
  label?: string;
}

interface FlatTreeRow {
  node: TreeNode;
  depth: number;
  parentId: string | null;
  hasBranch: boolean;
  isExpanded: boolean;
  isLoading: boolean;
}

function attachLazyChildren(
  list: readonly TreeNode[],
  targetId: string,
  loaded: readonly TreeNode[],
): TreeNode[] {
  return list.map((node) => {
    if (node.id === targetId) {
      return { ...node, children: loaded, hasChildren: loaded.length > 0 };
    }
    if (node.children && node.children.length > 0) {
      return { ...node, children: attachLazyChildren(node.children, targetId, loaded) };
    }
    return node;
  });
}

export function TreeView({
  nodes,
  multiple = false,
  selectedIds: controlledSelected,
  defaultSelectedIds = [],
  onSelectedIdsChange,
  expandedIds: controlledExpanded,
  defaultExpandedIds = [],
  onExpandedIdsChange,
  onLoadChildren,
  corners,
  borderStyle,
  label = 'Árbol de elementos',
  className,
  ...rest
}: TreeViewProps) {
  const [selectedIds, setSelectedIds] = useControllableState<string[]>({
    value: controlledSelected,
    defaultValue: defaultSelectedIds,
    onChange: onSelectedIdsChange,
  });

  const [expandedIds, setExpandedIds] = useControllableState<string[]>({
    value: controlledExpanded,
    defaultValue: defaultExpandedIds,
    onChange: onExpandedIdsChange,
  });

  const [lazyMap, setLazyMap] = useState<Record<string, readonly TreeNode[]>>({});
  const [loadingIds, setLoadingIds] = useState<string[]>([]);
  const [focusedId, setFocusedId] = useState<string | null>(null);
  const itemRefs = useRef<Map<string, HTMLDivElement>>(new Map());

  const mergedNodes = useMemo(() => {
    const entries = Object.entries(lazyMap);
    if (entries.length === 0) return nodes;
    let current: readonly TreeNode[] = nodes;
    for (const [id, children] of entries) {
      current = attachLazyChildren(current, id, children);
    }
    return current;
  }, [lazyMap, nodes]);

  const flatRows = useMemo<FlatTreeRow[]>(() => {
    const rows: FlatTreeRow[] = [];
    const walk = (list: readonly TreeNode[], depth: number, parentId: string | null) => {
      for (const node of list) {
        const hasStaticChildren = Boolean(node.children && node.children.length > 0);
        const hasBranch = hasStaticChildren || Boolean(node.hasChildren);
        const isExpanded = hasBranch && expandedIds.includes(node.id);
        const isLoading = loadingIds.includes(node.id);
        rows.push({ node, depth, parentId, hasBranch, isExpanded, isLoading });
        if (isExpanded && node.children && node.children.length > 0) {
          walk(node.children, depth + 1, node.id);
        }
      }
    };
    walk(mergedNodes, 0, null);
    return rows;
  }, [expandedIds, loadingIds, mergedNodes]);

  const activeFocusId = useMemo(() => {
    if (focusedId && flatRows.some((r) => r.node.id === focusedId)) return focusedId;
    const firstSelected = selectedIds.find((id) => flatRows.some((r) => r.node.id === id));
    if (firstSelected) return firstSelected;
    return flatRows[0]?.node.id ?? null;
  }, [flatRows, focusedId, selectedIds]);

  const focusNode = useCallback((id: string) => {
    setFocusedId(id);
    const el = itemRefs.current.get(id);
    el?.focus();
  }, []);

  const toggleExpand = useCallback(
    async (row: FlatTreeRow) => {
      if (!row.hasBranch || row.node.disabled) return;
      const isCurrentlyExpanded = expandedIds.includes(row.node.id);
      if (isCurrentlyExpanded) {
        setExpandedIds(expandedIds.filter((id) => id !== row.node.id));
        return;
      }

      const needsLazy =
        Boolean(row.node.hasChildren) &&
        (!row.node.children || row.node.children.length === 0) &&
        !(row.node.id in lazyMap) &&
        Boolean(onLoadChildren);

      setExpandedIds([...expandedIds, row.node.id]);

      if (needsLazy && onLoadChildren) {
        setLoadingIds((prev) => (prev.includes(row.node.id) ? prev : [...prev, row.node.id]));
        try {
          const loaded = await onLoadChildren(row.node);
          setLazyMap((prev) => ({ ...prev, [row.node.id]: loaded }));
        } finally {
          setLoadingIds((prev) => prev.filter((id) => id !== row.node.id));
        }
      }
    },
    [expandedIds, lazyMap, onLoadChildren, setExpandedIds],
  );

  const toggleSelect = useCallback(
    (node: TreeNode) => {
      if (node.disabled) return;
      if (multiple) {
        const exists = selectedIds.includes(node.id);
        setSelectedIds(
          exists ? selectedIds.filter((id) => id !== node.id) : [...selectedIds, node.id],
        );
      } else {
        setSelectedIds([node.id]);
      }
    },
    [multiple, selectedIds, setSelectedIds],
  );

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>, rowIndex: number) => {
    const row = flatRows[rowIndex];
    if (!row) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      const next = flatRows[Math.min(flatRows.length - 1, rowIndex + 1)];
      if (next) focusNode(next.node.id);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      const prev = flatRows[Math.max(0, rowIndex - 1)];
      if (prev) focusNode(prev.node.id);
    } else if (e.key === 'Home') {
      e.preventDefault();
      const first = flatRows[0];
      if (first) focusNode(first.node.id);
    } else if (e.key === 'End') {
      e.preventDefault();
      const last = flatRows[flatRows.length - 1];
      if (last) focusNode(last.node.id);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      if (row.hasBranch && !row.isExpanded) {
        void toggleExpand(row);
      } else if (row.hasBranch && row.isExpanded) {
        const firstChild = flatRows[rowIndex + 1];
        if (firstChild && firstChild.parentId === row.node.id) {
          focusNode(firstChild.node.id);
        }
      }
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      if (row.hasBranch && row.isExpanded) {
        void toggleExpand(row);
      } else if (row.parentId) {
        focusNode(row.parentId);
      }
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      toggleSelect(row.node);
    }
  };

  const renderNodes = (list: readonly TreeNode[], depth: number): ReactNode => {
    return list.map((node) => {
      const rowIndex = flatRows.findIndex((r) => r.node.id === node.id);
      const row = flatRows[rowIndex];
      if (!row) return null;

      const isSelected = selectedIds.includes(node.id);
      const isFocusable = activeFocusId === node.id;

      return (
        <div
          key={node.id}
          role="treeitem"
          aria-label={node.label}
          aria-expanded={row.hasBranch ? row.isExpanded : undefined}
          aria-selected={isSelected}
          aria-disabled={node.disabled || undefined}
          aria-level={depth + 1}
          tabIndex={isFocusable ? 0 : -1}
          ref={(el) => {
            if (el) itemRefs.current.set(node.id, el);
            else itemRefs.current.delete(node.id);
          }}
          className={cx(
            'ms-tree__item',
            isSelected && 'ms-tree__item--selected',
            node.disabled && 'ms-tree__item--disabled',
          )}
          onFocus={(e) => {
            e.stopPropagation();
            setFocusedId(node.id);
          }}
          onKeyDown={(e) => {
            e.stopPropagation();
            handleKeyDown(e, rowIndex);
          }}
        >
          <div
            className="ms-tree__row"
            style={{ paddingLeft: `${depth * 18 + 8}px` }}
            onClick={() => {
              setFocusedId(node.id);
              toggleSelect(node);
            }}
          >
            {row.hasBranch ? (
              <span
                className="ms-tree__toggle"
                aria-hidden="true"
                onClick={(e) => {
                  e.stopPropagation();
                  void toggleExpand(row);
                }}
              >
                <PixelIcon name={row.isExpanded ? 'chevron-down' : 'chevron-right'} size={12} />
              </span>
            ) : (
              <span className="ms-tree__spacer" aria-hidden="true" />
            )}

            {node.icon && (
              <span className="ms-tree__icon" aria-hidden="true">
                {typeof node.icon === 'string' ? (
                  <PixelIcon name={node.icon as PixelIconName} size={14} />
                ) : (
                  node.icon
                )}
              </span>
            )}

            <span className="ms-tree__label">{node.label}</span>

            {row.isLoading && (
              <span className="ms-tree__loading" role="status">
                Cargando…
              </span>
            )}

            {node.badge && <span className="ms-tree__badge">{node.badge}</span>}
          </div>

          {row.hasBranch && row.isExpanded && node.children && node.children.length > 0 && (
            <div role="group" className="ms-tree__group">
              {renderNodes(node.children, depth + 1)}
            </div>
          )}
        </div>
      );
    });
  };

  return (
    <div
      role="tree"
      aria-label={label}
      aria-multiselectable={multiple || undefined}
      className={cx('ms-tree', cornerClasses(corners, borderStyle), className)}
      {...rest}
    >
      {renderNodes(mergedNodes, 0)}
    </div>
  );
}
