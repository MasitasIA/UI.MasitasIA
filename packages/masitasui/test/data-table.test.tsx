import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { DataTable, type DataTableColumn } from '../src/data-viz/data-table/data-table';

interface ScoreRow {
  id: string;
  player: string;
  points: number;
}

const sampleRows: ScoreRow[] = [
  { id: '1', player: 'Menta', points: 20 },
  { id: '2', player: 'Frutilla', points: 100 },
  { id: '3', player: 'Dulce', points: 5 },
  { id: '4', player: 'Choco', points: 300 },
];

const columns: DataTableColumn<ScoreRow>[] = [
  { key: 'player', header: 'Jugador', sortable: true, accessor: (r) => r.player },
  {
    key: 'points',
    header: 'Puntos',
    type: 'number',
    sortable: true,
    accessor: (r) => r.points,
  },
];

describe('DataTable behavior', () => {
  it('sorts numerically ascending and descending and toggles aria-sort cleanly', async () => {
    const user = userEvent.setup();
    render(<DataTable data={sampleRows} columns={columns} getRowId={(r) => r.id} pageSize={10} />);

    const pointsBtn = screen.getByRole('button', { name: 'Puntos' });
    await user.click(pointsBtn);

    const getOrder = () =>
      screen
        .getAllByRole('row')
        .slice(1)
        .map((row) => within(row).getAllByRole('cell')[0]!.textContent);

    expect(getOrder()).toEqual(['Dulce', 'Menta', 'Frutilla', 'Choco']);
    expect(screen.getByRole('columnheader', { name: /Puntos/ })).toHaveAttribute(
      'aria-sort',
      'ascending',
    );

    await user.click(pointsBtn);
    expect(getOrder()).toEqual(['Choco', 'Frutilla', 'Menta', 'Dulce']);
    expect(screen.getByRole('columnheader', { name: /Puntos/ })).toHaveAttribute(
      'aria-sort',
      'descending',
    );
  });

  it('handles row selection, select-all, and indeterminate header state', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();

    render(
      <DataTable
        data={sampleRows}
        columns={columns}
        getRowId={(r) => r.id}
        selectable
        onSelectionChange={onSelect}
        pageSize={2}
      />,
    );

    const selectAll = screen.getByLabelText(
      'Seleccionar todas las filas de esta página',
    ) as HTMLInputElement;
    const firstRowChk = screen.getByLabelText('Seleccionar fila 1');

    await user.click(firstRowChk);
    expect(onSelect).toHaveBeenLastCalledWith(['1']);
    expect(selectAll.indeterminate).toBe(true);

    await user.click(selectAll);
    expect(onSelect).toHaveBeenLastCalledWith(['1', '2']);
    expect(selectAll.checked).toBe(true);
    expect(selectAll.indeterminate).toBe(false);
  });

  it('filters rows, resets page, and renders custom emptyMessage', async () => {
    const user = userEvent.setup();
    render(
      <DataTable
        data={sampleRows}
        columns={columns}
        getRowId={(r) => r.id}
        pageSize={2}
        emptyMessage="Sin jugadores encontrados"
      />,
    );

    // Ir a página 2 y luego filtrar por algo de la página 1
    await user.click(screen.getByRole('button', { name: 'Página 2' }));
    expect(screen.getByText('Dulce')).toBeInTheDocument();

    const search = screen.getByPlaceholderText('Filtrar filas…');
    await user.type(search, 'Menta');
    expect(screen.getByText('Menta')).toBeInTheDocument();

    await user.clear(search);
    await user.type(search, 'inexistente');
    expect(screen.getByText('Sin jugadores encontrados')).toBeInTheDocument();
  });
});
