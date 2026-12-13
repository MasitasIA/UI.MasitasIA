import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderToString } from 'react-dom/server';
import { axe } from 'vitest-axe';
import {
  ContextMenu,
  DonutChart,
  GaugeChart,
  PixelDialogue,
  PixelInventory,
} from '../src';

describe('Tanda 2 (v0.3.0): ContextMenu, PixelInventory, PixelDialogue, DonutChart, GaugeChart', () => {
  it('ContextMenu abre con clic derecho, ejecuta opción y cierra con Escape', async () => {
    const user = userEvent.setup();
    const onCopy = vi.fn();

    render(
      <ContextMenu
        items={[
          { id: 'copy', label: 'Copiar', onSelect: onCopy },
          { id: 'del', label: 'Eliminar', danger: true, onSelect: vi.fn() },
        ]}
      >
        <div>Zona interactiva</div>
      </ContextMenu>,
    );

    fireEvent.contextMenu(screen.getByText('Zona interactiva'));
    expect(screen.getByRole('menu')).toBeVisible();
    await user.click(screen.getByRole('menuitem', { name: 'Copiar' }));
    expect(onCopy).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  });

  it('PixelInventory navega casillas con flechas, inspecciona y ejecuta onUseItem', async () => {
    const user = userEvent.setup();
    const onUse = vi.fn();

    const { container } = render(
      <PixelInventory
        slots={4}
        columns={2}
        items={[
          { id: 'p1', name: 'Poción', description: '+20 HP', rarity: 'common', quantity: 3 },
          { id: 'g1', name: 'Gema', description: '+50 XP', rarity: 'legendary' },
        ]}
        onUseItem={onUse}
      />,
    );

    expect(screen.getByText('Poción')).toBeVisible();
    const slot0 = container.querySelector<HTMLButtonElement>('[data-slot="0"]')!;
    slot0.focus();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByText('Gema')).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Usar ítem' }));
    expect(onUse).toHaveBeenCalledWith(expect.objectContaining({ id: 'g1' }), 1);
    expect(await axe(container)).toHaveNoViolations();
  });

  it('PixelDialogue muestra opciones de respuesta y pasa axe', async () => {
    const user = userEvent.setup();
    const onChoice = vi.fn();

    const { container } = render(
      <PixelDialogue
        speaker="NPC"
        text="¿Aceptás la misión?"
        speed={0}
        choices={[
          { id: 'yes', label: 'Sí, vamos', onSelect: onChoice },
          { id: 'no', label: 'Más tarde', onSelect: vi.fn() },
        ]}
      />,
    );

    expect(screen.getByText('NPC')).toBeVisible();
    await user.click(screen.getByRole('button', { name: /Sí, vamos/ }));
    expect(onChoice).toHaveBeenCalledTimes(1);
    expect(await axe(container)).toHaveNoViolations();
  });

  it('DonutChart y GaugeChart renderizan SVG accesible sin violaciones axe', async () => {
    const { container } = render(
      <div>
        <DonutChart
          data={[
            { label: 'Core', value: 31 },
            { label: 'DataViz', value: 8 },
          ]}
        />
        <GaugeChart value={85} label="SCORE" unit="%" />
      </div>,
    );

    expect(screen.getByRole('meter', { name: 'SCORE' })).toHaveAttribute('aria-valuenow', '85');
    expect(screen.getByText('39')).toBeVisible();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('los 5 componentes de Tanda 2 renderizan en SSR sin errores', () => {
    const html = renderToString(
      <div>
        <ContextMenu items={[{ id: 'a', label: 'A', onSelect: () => {} }]}>
          <span>Target</span>
        </ContextMenu>
        <PixelInventory items={[{ id: '1', name: 'Espada' }]} />
        <PixelDialogue speaker="Guía" text="Hola SSR" speed={0} />
        <DonutChart data={[{ label: 'X', value: 10 }]} />
        <GaugeChart value={70} label="SSR" />
      </div>,
    );
    expect(html).toContain('Espada');
    expect(html).toContain('Hola SSR');
  });
});
