import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderToString } from 'react-dom/server';
import { axe } from 'vitest-axe';
import {
  Button,
  Combobox,
  CommandPalette,
  DatePicker,
  Drawer,
  EmptyState,
  FileUpload,
} from '../src';

describe('Tanda 1 Core UI: DatePicker, Combobox, CommandPalette, FileUpload, EmptyState, Drawer', () => {
  it('EmptyState renderiza contenido, acciones y pasa axe', async () => {
    const { container } = render(
      <EmptyState
        title="Sin elementos"
        description="Creá el primero para comenzar."
        action={<Button size="sm">Nuevo</Button>}
      />,
    );
    expect(screen.getByText('Sin elementos')).toBeVisible();
    expect(screen.getByRole('button', { name: 'Nuevo' })).toBeVisible();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('Drawer abre y cierra con botón y pasa axe', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    const { container } = render(
      <Drawer open title="Menú lateral" description="Navegación" onClose={onClose}>
        <p>Contenido del drawer</p>
      </Drawer>,
    );
    expect(screen.getByText('Menú lateral')).toBeVisible();
    expect(screen.getByText('Contenido del drawer')).toBeVisible();
    expect(await axe(container)).toHaveNoViolations();

    await user.click(screen.getByRole('button', { name: 'Cerrar panel' }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('FileUpload acepta archivos válidos, rechaza inválidos y permite quitarlos', async () => {
    const user = userEvent.setup();
    const onFilesChange = vi.fn();
    const onError = vi.fn();

    const { container } = render(
      <FileUpload
        accept=".png,.txt"
        maxSizeBytes={100}
        onFilesChange={onFilesChange}
        onError={onError}
      />,
    );

    const input = container.querySelector<HTMLInputElement>('input[type="file"]')!;
    const okFile = new File(['hola'], 'sprite.png', { type: 'image/png' });
    await user.upload(input, okFile);
    expect(screen.getByText('sprite.png')).toBeVisible();
    expect(onFilesChange).toHaveBeenLastCalledWith([okFile]);

    await user.click(screen.getByRole('button', { name: 'Quitar sprite.png' }));
    expect(screen.queryByText('sprite.png')).not.toBeInTheDocument();

    const bigFile = new File(['x'.repeat(200)], 'grande.txt', { type: 'text/plain' });
    await user.upload(input, bigFile);
    expect(onError).toHaveBeenCalled();
    expect(screen.getByRole('alert')).toHaveTextContent('supera el tamaño máximo');
  });

  it('DatePicker abre calendario, selecciona un día ISO y respeta min/max', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();

    const { container } = render(
      <DatePicker
        defaultValue="2026-12-10"
        min="2026-12-05"
        max="2026-12-20"
        onValueChange={onValueChange}
      />,
    );

    await user.click(screen.getByRole('button', { name: 'Seleccionar fecha' }));
    expect(screen.getByRole('dialog', { name: 'Calendario' })).toBeVisible();

    const disabledDay = container.querySelector<HTMLButtonElement>('button[data-date="2026-12-01"]');
    expect(disabledDay).toBeDisabled();

    const validDay = container.querySelector<HTMLButtonElement>('button[data-date="2026-12-15"]')!;
    await user.click(validDay);
    expect(onValueChange).toHaveBeenCalledWith('2026-12-15');
    expect(screen.queryByRole('dialog', { name: 'Calendario' })).not.toBeInTheDocument();
  });

  it('Combobox filtra sin acentos y selecciona con teclado (ArrowDown + Enter)', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();

    render(
      <Combobox
        options={[
          { value: 'ar', label: 'Argentina' },
          { value: 'es', label: 'España' },
          { value: 'mx', label: 'México' },
        ]}
        onValueChange={onValueChange}
        label="País"
      />,
    );

    const input = screen.getByRole('combobox', { name: 'País' });
    await user.click(input);
    await user.type(input, 'mexico');
    expect(screen.getByRole('option', { name: 'México' })).toBeVisible();
    await user.keyboard('{Enter}');
    expect(onValueChange).toHaveBeenCalledWith('mx');
  });

  it('CommandPalette filtra, navega con teclado y ejecuta la acción seleccionada', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    const onRun = vi.fn();

    render(
      <CommandPalette
        open
        onClose={onClose}
        items={[
          { id: '1', group: 'Acciones', title: 'Abrir configuración', onSelect: vi.fn() },
          { id: '2', group: 'Acciones', title: 'Crear botón', onSelect: onRun },
        ]}
      />,
    );

    const input = screen.getByRole('combobox');
    await user.type(input, 'boton');
    await user.keyboard('{Enter}');
    expect(onRun).toHaveBeenCalledTimes(1);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('los 6 componentes renderizan en SSR (renderToString) sin errores', () => {
    const html = renderToString(
      <div>
        <EmptyState title="Vacío" />
        <Drawer open={false} onClose={() => {}} title="Drawer">
          Body
        </Drawer>
        <FileUpload />
        <DatePicker defaultValue="2026-12-12" />
        <Combobox options={[{ value: 'a', label: 'A' }]} />
        <CommandPalette open={false} onClose={() => {}} items={[]} />
      </div>,
    );
    expect(html).toContain('Vacío');
  });
});
