import { DataTable, type DataTableColumn } from '../data-table';
import { Badge } from '../../../core/badge/badge';

interface ItemRow {
  id: string;
  nombre: string;
  categoria: string;
  descargas: number;
}

const rows: ItemRow[] = [
  { id: '1', nombre: 'button', categoria: 'Core UI', descargas: 4820 },
  { id: '2', nombre: 'pixel-card', categoria: 'Pixel Art', descargas: 3910 },
  { id: '3', nombre: 'starfield', categoria: 'Backgrounds', descargas: 3540 },
  { id: '4', nombre: 'modal', categoria: 'Core UI', descargas: 2980 },
  { id: '5', nombre: 'typewriter', categoria: 'Animations', descargas: 2640 },
  { id: '6', nombre: 'data-table', categoria: 'Data Viz', descargas: 2210 },
];

const columns: DataTableColumn<ItemRow>[] = [
  { key: 'nombre', header: 'Componente', sortable: true, accessor: (r) => r.nombre },
  {
    key: 'categoria',
    header: 'Categoría',
    sortable: true,
    accessor: (r) => r.categoria,
    cell: (r) => <Badge tone="secondary">{r.categoria}</Badge>,
  },
  {
    key: 'descargas',
    header: 'Instalaciones',
    type: 'number',
    sortable: true,
    accessor: (r) => r.descargas,
    cell: (r) => r.descargas.toLocaleString('es-AR'),
  },
];

export default function DataTableBasicExample() {
  return <DataTable data={rows} columns={columns} getRowId={(r) => r.id} selectable pageSize={4} />;
}
