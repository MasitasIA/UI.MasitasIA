import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'vitest-axe';
import { describe, expect, it, vi } from 'vitest';
import { Accordion, AccordionItem } from '../src/core/accordion/accordion';
import { Alert } from '../src/core/alert/alert';
import { Breadcrumb, BreadcrumbItem } from '../src/core/breadcrumb/breadcrumb';
import { Card, CardBody, CardHeader } from '../src/core/card/card';
import { Dialog } from '../src/core/dialog/dialog';
import { DropdownItem, DropdownMenu } from '../src/core/dropdown-menu/dropdown-menu';
import { Navbar, NavbarLink } from '../src/core/navbar/navbar';
import { Pagination } from '../src/core/pagination/pagination';
import { Popover } from '../src/core/popover/popover';
import { Sidebar, SidebarItem, SidebarSection } from '../src/core/sidebar/sidebar';
import { Tab, TabList, TabPanel, Tabs } from '../src/core/tabs/tabs';
import { ToastProvider, useToast } from '../src/core/toast/toast';
import { Tooltip } from '../src/core/tooltip/tooltip';
import { Button } from '../src/core/button/button';

function ToastDemo() {
  const { toast } = useToast();
  return (
    <Button onClick={() => toast({ title: 'Guardado', tone: 'success', duration: 0 })}>
      Notificar
    </Button>
  );
}

describe('Containers, Overlays, and Navigation', () => {
  it('navigates Tabs with keyboard arrows and renders Card, Alert, Accordion, Breadcrumb, Pagination, Navbar, Sidebar', async () => {
    const user = userEvent.setup();
    const onPage = vi.fn();
    const { container } = render(
      <div>
        <Navbar brand="Masitas">
          <NavbarLink href="#home" active>
            Inicio
          </NavbarLink>
        </Navbar>
        <Sidebar label="Menú">
          <SidebarSection title="Sección">
            <SidebarItem active>Panel</SidebarItem>
          </SidebarSection>
        </Sidebar>
        <Breadcrumb>
          <BreadcrumbItem href="#a">Raíz</BreadcrumbItem>
          <BreadcrumbItem current>Detalle</BreadcrumbItem>
        </Breadcrumb>
        <Card>
          <CardHeader title="Tarjeta" />
          <CardBody>Contenido</CardBody>
        </Card>
        <Alert tone="info" title="Info">
          Mensaje
        </Alert>
        <Accordion exclusive>
          <AccordionItem title="Pregunta 1" open>
            Respuesta 1
          </AccordionItem>
          <AccordionItem title="Pregunta 2">Respuesta 2</AccordionItem>
        </Accordion>
        <Tabs defaultValue="uno">
          <TabList aria-label="Vistas">
            <Tab value="uno">Uno</Tab>
            <Tab value="dos">Dos</Tab>
          </TabList>
          <TabPanel value="uno">Panel Uno</TabPanel>
          <TabPanel value="dos">Panel Dos</TabPanel>
        </Tabs>
        <Pagination page={2} totalPages={5} onPageChange={onPage} />
      </div>,
    );

    const tabUno = screen.getByRole('tab', { name: 'Uno' });
    tabUno.focus();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('tabpanel')).toHaveTextContent('Panel Dos');

    await user.click(screen.getByRole('button', { name: 'Página 3' }));
    expect(onPage).toHaveBeenCalledWith(3);

    expect(await axe(container)).toHaveNoViolations();
  });

  it('opens and interacts with Tooltip, Popover, DropdownMenu, Toast, and Dialog', async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn();
    const onSelect = vi.fn();

    render(
      <ToastProvider>
        <Tooltip content="Ayuda rápida" delay={0}>
          <Button>Con tooltip</Button>
        </Tooltip>
        <Popover trigger="Abrir popover" title="Título Popover">
          Detalle flotante
        </Popover>
        <DropdownMenu trigger="Opciones">
          <DropdownItem onSelect={onSelect}>Duplicar</DropdownItem>
        </DropdownMenu>
        <ToastDemo />
        <Dialog
          open
          title="Confirmar acción"
          onClose={() => {}}
          onConfirm={onConfirm}
        />
      </ToastProvider>,
    );

    await user.hover(screen.getByRole('button', { name: 'Con tooltip' }));
    expect(screen.getByRole('tooltip')).toHaveTextContent('Ayuda rápida');

    await user.click(screen.getByRole('button', { name: 'Abrir popover' }));
    expect(screen.getByText('Detalle flotante')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Opciones' }));
    await user.click(screen.getByRole('menuitem', { name: 'Duplicar' }));
    expect(onSelect).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole('button', { name: 'Notificar' }));
    expect(screen.getByText('Guardado')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Confirmar' }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });
});
