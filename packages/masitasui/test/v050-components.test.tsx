import { describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderToString } from 'react-dom/server';
import { axe } from 'vitest-axe';
import {
  PixelCraftingGrid,
  PixelQuestLog,
  RadarChart,
  Stepper,
  TreeView,
} from '../src';

describe('v0.5.0 — Bloque A (TreeView, Stepper, PixelQuestLog, PixelCraftingGrid, RadarChart)', () => {
  it('TreeView navega con teclado WAI-ARIA, expande hijos lazy y pasa vitest-axe', async () => {
    const user = userEvent.setup();
    const onLoad = vi.fn().mockResolvedValue([{ id: 'lazy-1', label: 'archivo-lazy.tsx' }]);
    const onSelect = vi.fn();

    const { container } = render(
      <TreeView
        label="Árbol de prueba"
        nodes={[
          { id: 'folder', label: 'Carpeta Lazy', hasChildren: true },
          { id: 'leaf', label: 'Archivo Base' },
        ]}
        onLoadChildren={onLoad}
        onSelectedIdsChange={onSelect}
      />,
    );

    await user.tab();
    expect(screen.getByRole('treeitem', { name: /Carpeta Lazy/i })).toHaveFocus();
    await user.keyboard('{ArrowRight}');
    await waitFor(() => expect(onLoad).toHaveBeenCalledTimes(1));
    expect(await screen.findByRole('treeitem', { name: /archivo-lazy\.tsx/i })).toBeVisible();

    await user.keyboard('{ArrowDown}{Enter}');
    expect(onSelect).toHaveBeenCalledWith(['lazy-1']);
    expect(await axe(container)).toHaveNoViolations();
  });

  it('Stepper respeta modo linear, bloquea pasos locked y pasa vitest-axe', async () => {
    const user = userEvent.setup();
    const onStepChange = vi.fn();

    const { container } = render(
      <Stepper
        linear
        defaultActiveStep={0}
        onStepChange={onStepChange}
        steps={[
          { id: 's1', title: 'Paso 1' },
          { id: 's2', title: 'Paso 2' },
          { id: 's3', title: 'Paso 3' },
          { id: 's4', title: 'Paso 4', status: 'locked' },
        ]}
      />,
    );

    // En modo linear desde paso 0, el paso 3 (índice 2) y el bloqueado están deshabilitados
    expect(screen.getByRole('button', { name: /Paso 3/i })).toBeDisabled();
    expect(screen.getByRole('button', { name: /Paso 4/i })).toBeDisabled();

    await user.click(screen.getByRole('button', { name: /Paso 2/i }));
    expect(onStepChange).toHaveBeenCalledWith(1, expect.objectContaining({ id: 's2' }));
    expect(await axe(container)).toHaveNoViolations();
  });

  it('PixelQuestLog filtra por estado, alterna objetivos interactivos y pasa vitest-axe', async () => {
    const user = userEvent.setup();
    const onToggle = vi.fn();

    const { container } = render(
      <PixelQuestLog
        onToggleObjective={onToggle}
        quests={[
          {
            id: 'q1',
            title: 'Misión Activa',
            status: 'active',
            objectives: [{ id: 'o1', label: 'Objetivo 1', completed: false }],
          },
          {
            id: 'q2',
            title: 'Misión Terminada',
            status: 'completed',
            objectives: [{ id: 'o2', label: 'Objetivo 2', completed: true }],
          },
        ]}
      />,
    );

    await user.click(screen.getByRole('button', { name: 'Objetivo 1' }));
    expect(onToggle).toHaveBeenCalledWith('q1', 'o1', true);

    await user.click(screen.getByRole('button', { name: /Completadas/i }));
    expect(screen.getByRole('heading', { name: 'Misión Terminada' })).toBeVisible();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('PixelCraftingGrid reconoce recetas shaped/shapeless, craftea y pasa vitest-axe', async () => {
    const user = userEvent.setup();
    const onCraft = vi.fn();

    const { container } = render(
      <PixelCraftingGrid
        gridSize={2}
        ingredients={[
          { id: 'a', name: 'Hierba' },
          { id: 'b', name: 'Esencia' },
        ]}
        recipes={[
          {
            id: 'r1',
            ingredients: ['a', 'b'],
            output: { id: 'pot', name: 'Poción Suprema', quantity: 2 },
          },
        ]}
        defaultSlots={['a', null, null, null]}
        onCraft={onCraft}
      />,
    );

    expect(screen.getByRole('button', { name: 'Craftear' })).toBeDisabled();

    // Seleccionar 'Esencia' y colocarla en la casilla 2
    await user.click(screen.getByRole('button', { name: 'Esencia' }));
    const slot1 = container.querySelector<HTMLButtonElement>('[data-craft-slot="1"]')!;
    await user.click(slot1);

    const craftBtn = screen.getByRole('button', { name: 'Craftear' });
    expect(craftBtn).toBeEnabled();
    await user.click(craftBtn);

    expect(onCraft).toHaveBeenCalledWith(
      expect.objectContaining({ id: 'r1' }),
      expect.objectContaining({ id: 'pot', name: 'Poción Suprema' }),
    );
    expect(await axe(container)).toHaveNoViolations();
  });

  it('RadarChart renderiza multi-serie, valida entradas inválidas y pasa vitest-axe', async () => {
    const user = userEvent.setup();
    const onInvalid = vi.fn();

    const { container } = render(
      <RadarChart
        axes={['ATQ', 'DEF', 'VEL', 'MAG']}
        max={100}
        onInvalid={onInvalid}
        series={[
          { id: 's1', label: 'Héroe', values: [80, 70, 60, 50] },
          { id: 's2', label: 'Mago', values: [30, Number.NaN, 75, 95] },
        ]}
      />,
    );

    expect(screen.getByRole('alert')).toBeVisible();
    expect(onInvalid).toHaveBeenCalledTimes(1);

    const legendBtn = screen.getByRole('button', { name: 'Héroe' });
    expect(legendBtn).toHaveAttribute('aria-pressed', 'true');
    await user.click(legendBtn);
    expect(legendBtn).toHaveAttribute('aria-pressed', 'false');

    expect(await axe(container)).toHaveNoViolations();
  });

  it('los 5 componentes de v0.5.0 renderizan en SSR sin errores', () => {
    const html = renderToString(
      <div>
        <TreeView nodes={[{ id: '1', label: 'Raíz' }]} />
        <Stepper steps={[{ id: 'a', title: 'Paso A' }, { id: 'b', title: 'Paso B' }]} />
        <PixelQuestLog
          quests={[
            {
              id: 'q',
              title: 'Quest SSR',
              status: 'active',
              objectives: [{ id: 'o', label: 'Obj', completed: false }],
            },
          ]}
        />
        <PixelCraftingGrid
          gridSize={2}
          ingredients={[{ id: 'x', name: 'X' }]}
          recipes={[]}
        />
        <RadarChart
          axes={['A', 'B', 'C']}
          series={[{ id: 's', label: 'S', values: [10, 20, 30] }]}
        />
      </div>,
    );

    expect(html).toContain('Raíz');
    expect(html).toContain('Paso A');
    expect(html).toContain('Quest SSR');
    expect(html).toContain('ms-craft');
    expect(html).toContain('ms-radar');
  });
});
