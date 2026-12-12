'use client';

import { useMemo, useState, type ReactNode } from 'react';
import { Checkbox } from '../../core/checkbox/checkbox';
import { Input } from '../../core/input/input';
import { Pagination } from '../../core/pagination/pagination';
import { cx } from '../../lib/cx';
import { PixelIcon } from '../../pixel-art/pixel-icon/pixel-icon';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
} from '../table/table';
import './data-table.css';

export interface DataTableColumn<T> {
  key: string;
  header: ReactNode;
  headerText?: string;
  sortable?: boolean;
  type?: 'string' | 'number';
  accessor: (row: T) => string | number;
  cell?: (row: T) => ReactNode;
}

export interface DataTableProps<T> {
  data: readonly T[];
  columns: readonly DataTableColumn<T>[];
  getRowId: (row: T) => string;
  caption?: string;
  searchable?: boolean;
  searchPlaceholder?: string;
  selectable?: boolean;
  selectedIds?: readonly string[];
  onSelectionChange?: (selectedIds: string[]) => void;
  pageSize?: number;
  emptyMessage?: ReactNode;
  className?: string;
}

const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' });

export function DataTable<T>({
  data,
  columns,
  getRowId,
  caption = 'Tabla de datos',
  searchable = true,
  searchPlaceholder = 'Filtrar filas…',
  selectable = false,
  selectedIds: controlledSelected,
  onSelectionChange,
  pageSize = 5,
  emptyMessage = 'No se encontraron resultados.',
  className,
}: DataTableProps<T>) {
  const [query, setQuery] = useState('');
  const [sortState, setSortState] = useState<{
    key: string;
    dir: 'ascending' | 'descending';
  } | null>(null);
  const [page, setPage] = useState(1);
  const [internalSelected, setInternalSelected] = useState<string[]>([]);
  const [announcement, setAnnouncement] = useState('');

  const selected = controlledSelected ?? internalSelected;
  const updateSelected = (next: string[]) => {
    if (controlledSelected === undefined) setInternalSelected(next);
    onSelectionChange?.(next);
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [...data];
    return data.filter((row) =>
      columns.some((col) => String(col.accessor(row)).toLowerCase().includes(q)),
    );
  }, [columns, data, query]);

  const sorted = useMemo(() => {
    if (!sortState) return filtered;
    const col = columns.find((c) => c.key === sortState.key);
    if (!col) return filtered;
    const factor = sortState.dir === 'ascending' ? 1 : -1;
    return [...filtered].sort((a, b) => {
      const va = col.accessor(a);
      const vb = col.accessor(b);
      if (col.type === 'number' || (typeof va === 'number' && typeof vb === 'number')) {
        return factor * (Number(va) - Number(vb));
      }
      return factor * collator.compare(String(va), String(vb));
    });
  }, [columns, filtered, sortState]);

  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pageRows = sorted.slice((safePage - 1) * pageSize, safePage * pageSize);

  const pageIds = pageRows.map(getRowId);
  const allPageSelected = pageIds.length > 0 && pageIds.every((id) => selected.includes(id));
  const somePageSelected = pageIds.some((id) => selected.includes(id)) && !allPageSelected;

  const toggleSort = (col: DataTableColumn<T>) => {
    const nextDir: 'ascending' | 'descending' =
      sortState?.key === col.key && sortState.dir === 'ascending' ? 'descending' : 'ascending';
    setSortState({ key: col.key, dir: nextDir });
    const label = col.headerText ?? (typeof col.header === 'string' ? col.header : col.key);
    setAnnouncement(
      `Ordenado por ${label}, ${nextDir === 'ascending' ? 'ascendente' : 'descendente'}, ${sorted.length} filas.`,
    );
  };

  return (
    <div className={cx('ms-datatable', className)}>
      {searchable && (
        <div className="ms-datatable__toolbar">
          <div className="ms-datatable__search">
            <Input
              size="sm"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              aria-label={searchPlaceholder}
              placeholder={searchPlaceholder}
              leftAddon={<PixelIcon name="search" size={14} />}
            />
          </div>
          <span className="ms-datatable__meta">{sorted.length} registro(s)</span>
        </div>
      )}

      <div role="status" className="ms-datatable__sr">
        {announcement}
      </div>

      <Table caption={caption} hideCaption>
        <TableHead>
          <TableRow>
            {selectable && (
              <TableHeaderCell className="ms-datatable__chk-cell">
                <Checkbox
                  aria-label="Seleccionar todas las filas de esta página"
                  checked={allPageSelected}
                  indeterminate={somePageSelected}
                  onChange={(e) => {
                    if (e.target.checked) {
                      updateSelected([...new Set([...selected, ...pageIds])]);
                    } else {
                      updateSelected(selected.filter((id) => !pageIds.includes(id)));
                    }
                  }}
                />
              </TableHeaderCell>
            )}
            {columns.map((col) => {
              const activeSort = sortState?.key === col.key ? sortState.dir : undefined;
              return (
                <TableHeaderCell
                  key={col.key}
                  aria-sort={activeSort}
                  className={cx(col.sortable && 'ms-datatable__th-sortable')}
                >
                  {col.sortable ? (
                    <button
                      type="button"
                      aria-description="Sortable"
                      onClick={() => toggleSort(col)}
                      className="ms-datatable__sort-btn"
                    >
                      <span>{col.header}</span>
                      <PixelIcon
                        name={
                          activeSort === 'ascending'
                            ? 'arrow-up'
                            : activeSort === 'descending'
                              ? 'arrow-down'
                              : 'sort'
                        }
                        size={13}
                      />
                    </button>
                  ) : (
                    col.header
                  )}
                </TableHeaderCell>
              );
            })}
          </TableRow>
        </TableHead>
        <TableBody>
          {pageRows.length === 0 ? (
            <TableRow>
              <TableCell
                colSpan={columns.length + (selectable ? 1 : 0)}
                className="ms-datatable__empty"
              >
                {emptyMessage}
              </TableCell>
            </TableRow>
          ) : (
            pageRows.map((row) => {
              const id = getRowId(row);
              const isSelected = selected.includes(id);
              return (
                <TableRow
                  key={id}
                  className={cx(isSelected && 'ms-datatable__row--selected')}
                >
                  {selectable && (
                    <TableCell className="ms-datatable__chk-cell">
                      <Checkbox
                        aria-label={`Seleccionar fila ${id}`}
                        checked={isSelected}
                        onChange={(e) => {
                          if (e.target.checked) updateSelected([...selected, id]);
                          else updateSelected(selected.filter((x) => x !== id));
                        }}
                      />
                    </TableCell>
                  )}
                  {columns.map((col) => (
                    <TableCell key={col.key}>
                      {col.cell ? col.cell(row) : String(col.accessor(row))}
                    </TableCell>
                  ))}
                </TableRow>
              );
            })
          )}
        </TableBody>
      </Table>

      {totalPages > 1 && (
        <div className="ms-datatable__footer">
          <span className="ms-datatable__meta">
            Página {safePage} de {totalPages}
          </span>
          <Pagination page={safePage} totalPages={totalPages} onPageChange={setPage} />
        </div>
      )}
    </div>
  );
}
