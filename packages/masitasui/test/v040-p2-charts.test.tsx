import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderToString } from 'react-dom/server';
import { axe } from 'vitest-axe';
import { AreaChart, FunnelChart, PieChart } from '../src';

describe('v0.4.0 P2 — Nuevos componentes Data Visualization (AreaChart, PieChart, FunnelChart)', () => {
  it('AreaChart renderiza múltiples series apiladas con datos faltantes (null) y pasa vitest-axe', async () => {
    const user = userEvent.setup();
    const { container } = render(
      <AreaChart
        stacked
        labels={['Ene', 'Feb', 'Mar', 'Abr']}
        series={[
          { id: 's1', label: 'CLI', data: [10, 20, null, 35] },
          { id: 's2', label: 'NPM', data: [5, 12, 15, 22] },
        ]}
      />,
    );

    expect(screen.getByRole('group', { name: 'Gráfico de áreas' })).toBeVisible();
    const legendBtn = screen.getByRole('button', { name: 'CLI' });
    expect(legendBtn).toHaveAttribute('aria-pressed', 'true');
    await user.click(legendBtn);
    expect(legendBtn).toHaveAttribute('aria-pressed', 'false');

    expect(await axe(container)).toHaveNoViolations();
  });

  it('PieChart reutiliza el motor polar, muestra porcentajes, alerta valores inválidos y pasa vitest-axe', async () => {
    const onInvalid = vi.fn();
    const { container } = render(
      <PieChart
        onInvalid={onInvalid}
        data={[
          { id: 'a', label: 'React', value: 60 },
          { id: 'b', label: 'Next.js', value: 40 },
          { id: 'bad', label: 'Inválido', value: -10 },
        ]}
      />,
    );

    expect(screen.getByRole('alert')).toBeVisible();
    expect(onInvalid).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('button', { name: 'React: 60 (60%)' })).toBeVisible();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('FunnelChart calcula porcentajes iniciales y conversión paso a paso en vertical y horizontal', async () => {
    const { container, rerender } = render(
      <FunnelChart
        stages={[
          { id: 'v', label: 'Visitas', value: 1000 },
          { id: 'r', label: 'Registros', value: 500 },
          { id: 'p', label: 'Pagos', value: 125 },
        ]}
      />,
    );

    expect(screen.getByText(/50% conv\./)).toBeVisible();
    expect(screen.getByText(/25% conv\./)).toBeVisible();
    expect(await axe(container)).toHaveNoViolations();

    rerender(
      <FunnelChart
        orientation="horizontal"
        stages={[
          { id: 'v', label: 'Visitas', value: 1000 },
          { id: 'r', label: 'Registros', value: 500 },
        ]}
      />,
    );
    expect(container.querySelector('.ms-funnel--horizontal')).not.toBeNull();
  });

  it('AreaChart, PieChart y FunnelChart son compatibles con SSR (renderToString)', () => {
    const html = renderToString(
      <div>
        <AreaChart labels={['A', 'B']} series={[{ id: 'x', label: 'X', data: [4, 8] }]} />
        <PieChart data={[{ label: 'P', value: 10 }]} />
        <FunnelChart stages={[{ label: 'E1', value: 100 }, { label: 'E2', value: 40 }]} />
      </div>,
    );

    expect(html).toContain('ms-area-chart');
    expect(html).toContain('ms-pie');
    expect(html).toContain('ms-funnel');
  });
});
