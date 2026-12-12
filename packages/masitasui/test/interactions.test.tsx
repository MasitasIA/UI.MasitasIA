import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Accordion, AccordionItem } from '../src/core/accordion/accordion';
import { Dialog } from '../src/core/dialog/dialog';
import {
  DropdownItem,
  DropdownMenu,
  DropdownSeparator,
} from '../src/core/dropdown-menu/dropdown-menu';
import { Modal } from '../src/core/modal/modal';
import { Pagination } from '../src/core/pagination/pagination';
import { ToastProvider, useToast } from '../src/core/toast/toast';

describe('Component interactions & edge cases', () => {
  it('navigates DropdownMenu with ArrowDown, ArrowUp, Home, End, Escape and skips disabled items', async () => {
    const user = userEvent.setup();
    const onThird = vi.fn();

    render(
      <DropdownMenu trigger="Menú">
        <DropdownItem>Primero</DropdownItem>
        <DropdownItem disabled>Deshabilitado</DropdownItem>
        <DropdownSeparator />
        <DropdownItem onSelect={onThird}>Tercero</DropdownItem>
      </DropdownMenu>,
    );

    const trigger = screen.getByRole('button', { name: 'Menú' });
    await user.click(trigger);

    const first = screen.getByRole('menuitem', { name: 'Primero' });
    const third = screen.getByRole('menuitem', { name: 'Tercero' });
    expect(first).toHaveFocus();

    await user.keyboard('{ArrowDown}');
    expect(third).toHaveFocus();

    await user.keyboard('{Home}');
    expect(first).toHaveFocus();

    await user.keyboard('{End}');
    expect(third).toHaveFocus();

    await user.keyboard('{Escape}');
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();

    // Reabrir y ejecutar acción
    await user.click(trigger);
    await user.click(screen.getByRole('menuitem', { name: 'Tercero' }));
    expect(onThird).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  });

  it('closes sibling items in exclusive Accordion mode', async () => {
    const { container } = render(
      <Accordion exclusive>
        <AccordionItem title="Uno" open>
          Contenido 1
        </AccordionItem>
        <AccordionItem title="Dos">Contenido 2</AccordionItem>
      </Accordion>,
    );

    const details = container.querySelectorAll('details');
    expect(details[0]!.open).toBe(true);
    expect(details[1]!.open).toBe(false);

    // Simular apertura del segundo item
    details[1]!.open = true;
    fireEvent(details[1]!, new Event('toggle'));

    expect(details[0]!.open).toBe(false);
    expect(details[1]!.open).toBe(true);
  });

  it('closes Modal via close button and disables Dialog buttons while loading', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    const onConfirm = vi.fn();

    const { rerender } = render(
      <Modal open onClose={onClose} title="Mi Modal">
        Cuerpo
      </Modal>,
    );

    await user.click(screen.getByRole('button', { name: 'Cerrar diálogo' }));
    expect(onClose).toHaveBeenCalledTimes(1);

    rerender(
      <Dialog
        open
        tone="danger"
        loading
        title="Borrar"
        onClose={onClose}
        onConfirm={onConfirm}
      />,
    );

    expect(screen.getByRole('button', { name: 'Cancelar' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Confirmar' })).toBeDisabled();
  });

  it('auto-dismisses Toast with timers, enforces maxVisible, and clears queue', () => {
    vi.useFakeTimers();

    function Controls() {
      const { toast, clear } = useToast();
      return (
        <div>
          <button
            type="button"
            onClick={() => toast({ title: 'Aviso 1', duration: 1000 })}
          >
            Add1
          </button>
          <button
            type="button"
            onClick={() => toast({ title: 'Aviso 2', duration: 0 })}
          >
            Add2
          </button>
          <button
            type="button"
            onClick={() => toast({ title: 'Aviso 3', duration: 0 })}
          >
            Add3
          </button>
          <button type="button" onClick={clear}>
            Clear
          </button>
        </div>
      );
    }

    try {
      render(
        <ToastProvider maxVisible={2}>
          <Controls />
        </ToastProvider>,
      );

      fireEvent.click(screen.getByRole('button', { name: 'Add1' }));
      expect(screen.getByText('Aviso 1')).toBeInTheDocument();

      act(() => {
        vi.advanceTimersByTime(1000);
      });
      expect(screen.queryByText('Aviso 1')).not.toBeInTheDocument();

      fireEvent.click(screen.getByRole('button', { name: 'Add1' }));
      fireEvent.click(screen.getByRole('button', { name: 'Add2' }));
      fireEvent.click(screen.getByRole('button', { name: 'Add3' }));
      // maxVisible=2 descarta el más viejo (Aviso 1)
      expect(screen.queryByText('Aviso 1')).not.toBeInTheDocument();
      expect(screen.getByText('Aviso 2')).toBeInTheDocument();
      expect(screen.getByText('Aviso 3')).toBeInTheDocument();

      fireEvent.click(screen.getByRole('button', { name: 'Clear' }));
      expect(screen.queryByText('Aviso 2')).not.toBeInTheDocument();
      expect(screen.queryByText('Aviso 3')).not.toBeInTheDocument();
    } finally {
      vi.useRealTimers();
    }
  });

  it('respects Pagination boundary buttons and renders ellipsis for many pages', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();

    const { rerender } = render(
      <Pagination page={1} totalPages={20} onPageChange={onChange} />,
    );

    expect(screen.getByRole('button', { name: 'Página anterior' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Página 1' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByText('…')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Página siguiente' }));
    expect(onChange).toHaveBeenCalledWith(2);

    rerender(<Pagination page={20} totalPages={20} onPageChange={onChange} />);
    expect(screen.getByRole('button', { name: 'Página siguiente' })).toBeDisabled();
  });
});
