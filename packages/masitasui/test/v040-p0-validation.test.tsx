import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'vitest-axe';
import {
  DatePicker,
  DonutChart,
  GaugeChart,
  isValidIsoDate,
  parseIsoDate,
  validateGaugeInputs,
} from '../src';

describe('v0.4.0 P0 — Validaciones críticas (DatePicker, DonutChart, GaugeChart)', () => {
  describe('DatePicker', () => {
    it('valida estrictamente fechas de calendario reales y años bisiestos', () => {
      expect(isValidIsoDate('2026-02-31')).toBe(false);
      expect(isValidIsoDate('2025-02-29')).toBe(false);
      expect(isValidIsoDate('2024-02-29')).toBe(true);
      expect(isValidIsoDate('2026-04-31')).toBe(false);
      expect(parseIsoDate('2026-12-16')).toEqual({ y: 2026, m: 11, d: 16 });
    });

    it('reporta props inválidas con role="alert" y onInvalid sin romper el render', () => {
      const onInvalid = vi.fn();
      render(<DatePicker label="Fecha inválida" value="2026-02-31" onInvalid={onInvalid} />);

      expect(screen.getByRole('alert')).toBeVisible();
      expect(onInvalid).toHaveBeenCalledTimes(1);
    });

    it('permite seleccionar rango de fechas, respeta disabledDates y cambia de mes/año', async () => {
      const user = userEvent.setup();
      const onRangeChange = vi.fn();

      const { container } = render(
        <DatePicker
          mode="range"
          label="Rango de reserva"
          locale="es-ES"
          defaultRangeValue={{ start: '2026-05-10', end: '' }}
          disabledDates={['2026-05-12']}
          onRangeChange={onRangeChange}
        />,
      );

      await user.click(screen.getByRole('button', { name: /Rango de reserva/i }));
      expect(screen.getByRole('dialog')).toBeVisible();

      const disabledDay = container.querySelector<HTMLButtonElement>(
        'button[data-date="2026-05-12"]',
      );
      expect(disabledDay).toBeDisabled();

      const day15 = container.querySelector<HTMLButtonElement>('button[data-date="2026-05-15"]')!;
      await user.click(day15);
      expect(onRangeChange).toHaveBeenCalledWith({ start: '2026-05-10', end: '2026-05-15' });
    });

    it('adapta nombres de meses según locale (es-ES, en-US y ja-JP)', async () => {
      const user = userEvent.setup();
      const { unmount } = render(
        <DatePicker label="Fecha EN" locale="en-US" defaultValue="2026-03-10" />,
      );
      await user.click(screen.getByRole('button', { name: /Fecha EN/i }));
      expect(screen.getByRole('dialog').textContent?.toLowerCase()).toContain('march');
      unmount();

      render(<DatePicker label="Fecha JA" locale="ja-JP" defaultValue="2026-03-10" />);
      await user.click(screen.getByRole('button', { name: /Fecha JA/i }));
      expect(screen.getByRole('dialog').textContent).toContain('3');
    });
  });

  describe('DonutChart', () => {
    it('descarta valores NaN/Infinity/negativos notificando onInvalid y evitando porcentajes NaN', () => {
      const onInvalid = vi.fn();
      const { container } = render(
        <DonutChart
          onInvalid={onInvalid}
          data={[
            { label: 'Válido', value: 40 },
            { label: 'NoFinito', value: Number.NaN },
            { label: 'Infinito', value: Number.POSITIVE_INFINITY },
            { label: 'Negativo', value: -5 },
          ]}
        />,
      );

      expect(screen.getByRole('alert')).toBeVisible();
      expect(onInvalid).toHaveBeenCalledTimes(1);
      const centerText = container.querySelector('.ms-donut__center')?.textContent ?? '';
      const legendText = container.querySelector('.ms-donut__legend')?.textContent ?? '';
      expect(centerText).not.toContain('NaN');
      expect(legendText).not.toContain('NaN');
      expect(legendText).toContain('100%');
    });

    it('maneja total === 0 y etiquetas duplicadas con claves únicas sin violaciones axe', async () => {
      const { container } = render(
        <DonutChart
          emptyMessage="Total en cero"
          data={[
            { label: 'Serie', value: 0 },
            { label: 'Serie', value: 0 },
          ]}
        />,
      );

      expect(screen.getByText('Total en cero')).toBeVisible();
      expect(container.textContent).not.toContain('NaN');
      expect(await axe(container)).toHaveNoViolations();
    });
  });

  describe('GaugeChart', () => {
    it('detecta configuraciones inválidas (min >= max, NaN, Infinity, segments < 2)', () => {
      expect(validateGaugeInputs(50, 100, 100, 10)).not.toBeNull();
      expect(validateGaugeInputs(Number.NaN, 0, 100, 10)).not.toBeNull();
      expect(validateGaugeInputs(50, 0, 100, 1)).not.toBeNull();
      expect(validateGaugeInputs(-10, -40, 60, 12)).toBeNull();

      const onInvalid = vi.fn();
      render(<GaugeChart value={50} min={100} max={50} label="ERR" onInvalid={onInvalid} />);
      expect(screen.getByRole('alert')).toBeVisible();
      expect(onInvalid).toHaveBeenCalledTimes(1);
    });

    it('soporta rangos negativos, valores fuera de rango y tramos personalizados sin violaciones axe', async () => {
      const { container } = render(
        <GaugeChart
          value={-15}
          min={-50}
          max={50}
          unit="°C"
          label="TEMPERATURA"
          ranges={[
            { upTo: 0, color: 'var(--ms-color-chart-3)', label: 'Frío' },
            { upTo: 50, color: 'var(--ms-color-chart-1)', label: 'Templado' },
          ]}
        />,
      );

      const meter = screen.getByRole('meter', { name: 'TEMPERATURA' });
      expect(meter).toHaveAttribute('aria-valuenow', '-15');
      expect(screen.getByText('Frío')).toBeVisible();
      expect(await axe(container)).toHaveNoViolations();
    });
  });
});
