import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  Accordion,
  AccordionItem,
  Checkbox,
  DropdownItem,
  DropdownMenu,
  Radio,
  RadioGroup,
  Switch,
  Tab,
  TabList,
  TabPanel,
  Tabs,
} from '../src';

describe('Navegación por teclado en componentes interactivos', () => {
  it('Tabs permite navegar con ArrowRight, ArrowLeft, End y Home', async () => {
    const user = userEvent.setup();
    render(
      <Tabs defaultValue="uno">
        <TabList aria-label="Pestañas">
          <Tab value="uno">Uno</Tab>
          <Tab value="dos">Dos</Tab>
          <Tab value="tres">Tres</Tab>
        </TabList>
        <TabPanel value="uno">Panel Uno</TabPanel>
        <TabPanel value="dos">Panel Dos</TabPanel>
        <TabPanel value="tres">Panel Tres</TabPanel>
      </Tabs>,
    );

    const tabUno = screen.getByRole('tab', { name: 'Uno' });
    const tabDos = screen.getByRole('tab', { name: 'Dos' });
    const tabTres = screen.getByRole('tab', { name: 'Tres' });

    tabUno.focus();
    await user.keyboard('{ArrowRight}');
    expect(tabDos).toHaveFocus();
    expect(tabDos).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByText('Panel Dos')).toBeVisible();

    await user.keyboard('{End}');
    expect(tabTres).toHaveFocus();
    expect(tabTres).toHaveAttribute('aria-selected', 'true');

    await user.keyboard('{Home}');
    expect(tabUno).toHaveFocus();
    expect(tabUno).toHaveAttribute('aria-selected', 'true');
  });

  it('DropdownMenu abre con Enter/Click, navega con flechas y cierra con Escape', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();

    render(
      <DropdownMenu trigger="Acciones">
        <DropdownItem onSelect={() => onSelect('editar')}>Editar</DropdownItem>
        <DropdownItem onSelect={() => onSelect('duplicar')}>Duplicar</DropdownItem>
      </DropdownMenu>,
    );

    const trigger = screen.getByRole('button', { name: 'Acciones' });
    trigger.focus();
    await user.keyboard('{Enter}');

    const item1 = screen.getByRole('menuitem', { name: 'Editar' });
    const item2 = screen.getByRole('menuitem', { name: 'Duplicar' });
    expect(item1).toBeVisible();

    await user.keyboard('{ArrowDown}');
    expect(item2).toHaveFocus();

    await user.keyboard('{Escape}');
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });

  it('Checkbox, Switch y RadioGroup responden a teclado (Space y flechas)', async () => {
    const user = userEvent.setup();
    render(
      <div>
        <Checkbox label="Acepto" />
        <Switch label="Sonido" />
        <RadioGroup name="dificultad" legend="Dificultad" defaultValue="facil">
          <Radio value="facil" label="Fácil" />
          <Radio value="dificil" label="Difícil" />
        </RadioGroup>
      </div>,
    );

    const checkbox = screen.getByRole('checkbox', { name: 'Acepto' });
    checkbox.focus();
    await user.keyboard(' ');
    expect(checkbox).toBeChecked();

    const sw = screen.getByRole('switch', { name: 'Sonido' });
    sw.focus();
    await user.keyboard(' ');
    expect(sw).toBeChecked();

    const radioFacil = screen.getByRole('radio', { name: 'Fácil' });
    const radioDificil = screen.getByRole('radio', { name: 'Difícil' });
    radioFacil.focus();
    await user.keyboard('{ArrowDown}');
    expect(radioDificil).toBeChecked();
  });

  it('Accordion permite enfocar summary con Tab y alternar su estado abierto', async () => {
    const user = userEvent.setup();
    const { container } = render(
      <Accordion>
        <AccordionItem title="Sección 1">Contenido desplegable</AccordionItem>
      </Accordion>,
    );

    const summary = container.querySelector('summary')!;
    const details = container.querySelector('details')!;
    await user.tab();
    expect(summary).toHaveFocus();
    expect(details.open).toBe(false);

    await user.click(summary);
    expect(details.open).toBe(true);
    expect(screen.getByText('Contenido desplegable')).toBeVisible();
  });
});
