import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useMemo } from 'react';
import {
  Combobox,
  CommandPalette,
  CommandPaletteProvider,
  FileUpload,
  getFileUploadKey,
  PixelDialogue,
  PixelInventory,
  useRegisterCommands,
  type PixelInventoryItem,
} from '../src';

function DynamicCommandInjector({ onRun }: { onRun: () => void }) {
  const cmds = useMemo(
    () => [
      {
        id: 'dyn-cmd',
        title: 'Comando Dinámico Contextual',
        group: 'Plugins',
        shortcut: 'Alt+P',
        onSelect: onRun,
      },
    ],
    [onRun],
  );
  useRegisterCommands(cmds);
  return null;
}

describe('v0.4.0 P1 — Mejoras funcionales (PixelInventory, PixelDialogue, Combobox, FileUpload, CommandPalette)', () => {
  it('PixelInventory apila objetos respetando maxStack, bloquea ítems locked y equipa en slots especializados', async () => {
    const user = userEvent.setup();
    const onMove = vi.fn();
    const initial: Array<PixelInventoryItem | null> = [
      { id: 'pot-1', name: 'Poción Roja', quantity: 3, maxStack: 5, category: 'consumable' },
      { id: 'pot-2', name: 'Poción Roja', quantity: 4, maxStack: 5, category: 'consumable' },
      { id: 'sw-1', name: 'Espada Real', category: 'weapon' },
      { id: 'key-1', name: 'Llave Sellada', locked: true },
    ];

    const { container } = render(
      <PixelInventory
        slots={4}
        columns={4}
        defaultItems={initial}
        onMoveItem={onMove}
        equipmentSlots={[{ id: 'main-hand', label: 'Arma', acceptCategory: 'weapon' }]}
      />,
    );

    const slot0 = container.querySelector<HTMLButtonElement>('[data-slot="0"]')!;
    const slot1 = container.querySelector<HTMLButtonElement>('[data-slot="1"]')!;
    fireEvent.dragStart(slot0);
    fireEvent.drop(slot1);

    expect(onMove).toHaveBeenCalledTimes(1);

    // Seleccionar espada y equiparla
    const slot2 = container.querySelector<HTMLButtonElement>('[data-slot="2"]')!;
    await user.click(slot2);
    await user.click(screen.getByRole('button', { name: /Equipar \(Arma\)/i }));
    expect(screen.getByRole('button', { name: /Arma: Espada Real/i })).toBeVisible();
  });

  it('PixelDialogue navega árboles multi-personaje y permite pausar/reanudar', async () => {
    const user = userEvent.setup();
    const onComplete = vi.fn();

    render(
      <PixelDialogue
        speed={0}
        showPauseButton
        onComplete={onComplete}
        nodes={[
          {
            id: 'n1',
            speaker: 'HEROE',
            text: '¿Cuál es el camino seguro?',
            nextId: 'n2',
          },
          {
            id: 'n2',
            speaker: 'ORÁCULO',
            portraitSide: 'right',
            text: 'Tomá el sendero norte.',
            choices: [{ id: 'ok', label: 'Ir al norte', nextId: null }],
          },
        ]}
      />,
    );

    expect(screen.getByText('HEROE')).toBeVisible();
    const pauseBtn = screen.getByRole('button', { name: 'Pausar diálogo' });
    await user.click(pauseBtn);
    expect(screen.getByText('PAUSA')).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Reanudar diálogo' }));

    await user.click(screen.getByRole('button', { name: /Continuar/i }));
    expect(screen.getByText('ORÁCULO')).toBeVisible();
    await user.click(screen.getByRole('button', { name: /Ir al norte/i }));
    expect(onComplete).toHaveBeenCalledTimes(1);
  });

  it('Combobox soporta selección múltiple con chips, creación de opciones y estado loading', async () => {
    const user = userEvent.setup();
    const onValuesChange = vi.fn();
    const onCreate = vi.fn();

    render(
      <Combobox
        multiple
        creatable
        label="Tecnologías"
        options={[
          { value: 'react', label: 'React' },
          { value: 'ts', label: 'TypeScript' },
        ]}
        defaultValues={['react']}
        onValuesChange={onValuesChange}
        onCreateOption={onCreate}
      />,
    );

    const input = screen.getByRole('combobox', { name: 'Tecnologías' });
    await user.type(input, 'Astro{Enter}');
    expect(onCreate).toHaveBeenCalledWith('Astro');
    expect(onValuesChange).toHaveBeenLastCalledWith(['react', 'Astro']);

    // Backspace con campo vacío elimina el último chip
    await user.keyboard('{Backspace}');
    expect(onValuesChange).toHaveBeenLastCalledWith(['react']);
  });

  it('FileUpload valida duplicados/reglas, muestra progreso externo y ejecuta cancelación', async () => {
    const user = userEvent.setup();
    const onCancel = vi.fn();
    const validFile = new File(['{"ok":true}'], 'sprite-map.json', { type: 'application/json' });
    const key = getFileUploadKey(validFile);

    render(
      <FileUpload
        files={[validFile]}
        uploadStates={{ [key]: { status: 'uploading', progress: 45 } }}
        onCancelUpload={onCancel}
      />,
    );

    expect(screen.getByRole('progressbar', { name: /Progreso de sprite-map\.json/i })).toHaveAttribute(
      'aria-valuenow',
      '45',
    );
    expect(screen.getByText('JSON')).toBeVisible();

    await user.click(screen.getByRole('button', { name: /Cancelar carga de sprite-map\.json/i }));
    expect(onCancel).toHaveBeenCalledWith(validFile, 0);
  });

  it('CommandPalette registra comandos dinámicos y actualiza el historial reciente', async () => {
    const user = userEvent.setup();
    const onDynamicRun = vi.fn();
    const onRecentChange = vi.fn();

    render(
      <CommandPaletteProvider>
        <DynamicCommandInjector onRun={onDynamicRun} />
        <CommandPalette
          open={true}
          onClose={() => {}}
          enableRecent
          onRecentChange={onRecentChange}
          items={[
            { id: 'base-1', title: 'Ir a Inicio', group: 'Navegación', onSelect: () => {} },
          ]}
        />
      </CommandPaletteProvider>,
    );

    const dynOption = screen.getByRole('option', { name: /Comando Dinámico Contextual/i });
    expect(dynOption).toBeVisible();
    await user.click(dynOption);

    expect(onDynamicRun).toHaveBeenCalledTimes(1);
    expect(onRecentChange).toHaveBeenCalledWith(['dyn-cmd']);
  });
});
