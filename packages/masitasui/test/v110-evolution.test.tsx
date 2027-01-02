import { createRef } from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import {
  BentoGrid,
  Button,
  createTheme,
  Grid,
  Input,
  MasitasProvider,
  Modal,
  PixelFrame,
  scales,
  Select,
  Sidebar,
  SidebarItem,
  Tab,
  TabList,
  TabPanel,
  Tabs,
  Textarea,
  ToastProvider,
  useToast,
} from '../src/index';
import { CLI_BLOCKS } from '../cli/blocks';
import { transformLiveCss, validateLiveCss } from '../../../apps/docs/src/sandbox/transform-live-css';

function ToastTrigger() {
  const { toast, toasts } = useToast();
  return (
    <div>
      <button type="button" onClick={() => toast({ title: `Toast #${toasts.length + 1}`, duration: 0 })}>
        Add
      </button>
      <span data-testid="count">{toasts.length}</span>
    </div>
  );
}

describe('MasitasUI v1.1.0 — correcciones P0 y evolución', () => {
  it('ToastProvider con maxVisible={1} desaloja el toast anterior correctamente', () => {
    render(
      <ToastProvider maxVisible={1}>
        <ToastTrigger />
      </ToastProvider>,
    );
    const btn = screen.getByRole('button', { name: 'Add' });
    fireEvent.click(btn);
    expect(screen.getByTestId('count').textContent).toBe('1');
    fireEvent.click(btn);
    expect(screen.getByTestId('count').textContent).toBe('1');
  });

  it('Textarea siempre renderiza .ms-textarea-wrap para soportar cornersScope="all"', () => {
    const { container } = render(
      <MasitasProvider defaultCorners="pixel" defaultCornersScope="all">
        <Textarea aria-label="Notas" />
      </MasitasProvider>,
    );
    expect(container.querySelector('.ms-textarea-wrap')).not.toBeNull();
  });

  it('SidebarItem con href conserva onClick, target y rel', () => {
    const onClick = vi.fn((e: React.MouseEvent<HTMLElement>) => e.preventDefault());
    render(
      <Sidebar label="Menú principal">
        <SidebarItem href="https://ui.masitasia.com.ar" target="_blank" rel="noopener" onClick={onClick}>
          Docs
        </SidebarItem>
      </Sidebar>,
    );
    const link = screen.getByRole('link', { name: 'Docs' });
    expect(link.getAttribute('target')).toBe('_blank');
    expect(link.getAttribute('rel')).toBe('noopener');
    fireEvent.click(link);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('Input y Select aplican style al contenedor externo (.ms-input-wrap / .ms-select-wrap)', () => {
    const { container } = render(
      <div>
        <Input aria-label="Nombre" style={{ maxWidth: 240 }} />
        <Select
          aria-label="Plan"
          style={{ maxWidth: 180 }}
          options={[{ value: 'pro', label: 'Pro' }]}
        />
      </div>,
    );
    expect((container.querySelector('.ms-input-wrap') as HTMLElement).style.maxWidth).toBe('240px');
    expect((container.querySelector('.ms-select-wrap') as HTMLElement).style.maxWidth).toBe('180px');
  });

  it('Tabs funciona en modo controlado sin requerir defaultValue', () => {
    const onChange = vi.fn();
    render(
      <Tabs value="b" onValueChange={onChange}>
        <TabList aria-label="Secciones">
          <Tab value="a">A</Tab>
          <Tab value="b">B</Tab>
        </TabList>
        <TabPanel value="a">Contenido A</TabPanel>
        <TabPanel value="b">Contenido B</TabPanel>
      </Tabs>,
    );
    expect(screen.getByText('Contenido B')).toBeTruthy();
    fireEvent.click(screen.getByRole('tab', { name: 'A' }));
    expect(onChange).toHaveBeenCalledWith('a');
  });

  it('Modal usa h2 para el título y reenvía ref (igual que PixelFrame)', () => {
    const modalRef = createRef<HTMLDialogElement>();
    const frameRef = createRef<HTMLDivElement>();
    const { container } = render(
      <>
        <Modal ref={modalRef} open={false} onClose={() => {}} title="Confirmar acción">
          <Button>Ok</Button>
        </Modal>
        <PixelFrame ref={frameRef}>Contenido</PixelFrame>
      </>,
    );
    expect(modalRef.current).toBeInstanceOf(HTMLDialogElement);
    expect(frameRef.current).toBeInstanceOf(HTMLDivElement);
    expect(container.querySelector('h2.ms-modal__title')?.textContent).toBe('Confirmar acción');
  });

  it('Quicksand está configurada como tipografía secundaria y createTheme soporta nuevas opciones', () => {
    expect(scales.font.body).toContain('Quicksand');
    const vars = createTheme({
      px: 3,
      borderWidth: 2,
      spacing: 1.15,
      shadows: { md: '4px 4px 0 0 #000' },
      focus: { width: 3, offset: 2 },
    });
    expect(vars['--ms-px']).toBe('3px');
    expect(vars['--ms-border-width']).toBe('2px');
    expect(vars['--ms-space-4']).toBe('18px');
    expect(vars['--ms-shadow-md']).toBe('4px 4px 0 0 #000');
    expect(vars['--ms-focus-width']).toBe('3px');
  });

  it('CLI_BLOCKS incluye los 9 blocks (4 originales + 4 SaaS/E-commerce + storefront)', () => {
    expect(CLI_BLOCKS).toHaveLength(9);
    const names = CLI_BLOCKS.map((b) => b.name);
    expect(names).toEqual(
      expect.arrayContaining([
        'dashboard-saas',
        'login-retro',
        'pricing-table',
        'rpg-profile',
        'ecommerce-product',
        'ecommerce-checkout',
        'ecommerce-storefront',
        'saas-settings',
        'saas-crm-table',
      ]),
    );
  });

  it('transformLiveCss no corrompe .live-scope-* y validateLiveCss detecta llaves sin cerrar', () => {
    const css = `.live-scope { --ms-px: 4px; }\n.live-scope-extra { content: "}"; }`;
    const out = transformLiveCss(css);
    expect(out).toContain('#sandbox-root { --ms-px: 4px; }');
    expect(out).toContain('.live-scope-extra { content: "}"; }');
    expect(validateLiveCss(css)).toBeNull();
    expect(validateLiveCss('.live-scope { --ms-px: 4px;')).not.toBeNull();
  });

  it('Grid y BentoGrid aplican ajuste responsive por defecto y permiten opt-out con responsive={false}', () => {
    const { container } = render(
      <div>
        <Grid columns={3} data-testid="g-auto">
          <div>A</div>
        </Grid>
        <Grid columns={3} responsive={false} data-testid="g-fixed">
          <div>B</div>
        </Grid>
        <BentoGrid columns={3} responsive={false} data-testid="b-fixed">
          <div>C</div>
        </BentoGrid>
      </div>,
    );
    const gAuto = container.querySelector('[data-testid="g-auto"]') as HTMLElement;
    const gFixed = container.querySelector('[data-testid="g-fixed"]') as HTMLElement;
    const bFixed = container.querySelector('[data-testid="b-fixed"]') as HTMLElement;
    expect(gAuto.getAttribute('data-ms-fit')).toBeNull();
    expect(gFixed.getAttribute('data-ms-fit')).toBe('off');
    expect(bFixed.getAttribute('data-ms-fit')).toBe('off');
  });
});
