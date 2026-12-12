import { defineItem } from '../../../meta';

export default defineItem({
  name: 'data-table',
  title: 'DataTable',
  category: 'data-viz',
  description: 'Tabla interactiva construida sobre Table, Pagination, Input y Checkbox con ordenamiento accesible (aria-sort), filtro y selección.',
  files: ['data-table.tsx', 'data-table.css'],
  api: [
    {
      name: 'DataTable',
      props: [
        { name: 'data', type: 'readonly T[]', required: true, description: 'Arreglo de filas tipadas.' },
        { name: 'columns', type: 'readonly DataTableColumn<T>[]', required: true, description: 'Definición de columnas, accesores y ordenamiento.' },
        { name: 'getRowId', type: '(row: T) => string', required: true, description: 'Clave estable por fila.' },
        { name: 'searchable', type: 'boolean', default: 'true', description: 'Muestra barra de búsqueda.' },
        { name: 'selectable', type: 'boolean', default: 'false', description: 'Permite seleccionar filas con Checkbox.' },
        { name: 'pageSize', type: 'number', default: '5', description: 'Filas por página.' },
      ],
    },
  ],
  examples: [{ name: 'basic', title: 'Catálogo ordenable, filtrable y paginado' }],
  a11y: [
    'Coloca <button type="button"> dentro de <th scope="col"> y aplica aria-sort únicamente en la columna ordenada.',
    'Anuncia cambios de orden en una única región role="status" usando comparación numérica y alfabética con Intl.Collator.',
  ],
  keywords: ['datagrid', 'sort', 'filter', 'table'],
});
