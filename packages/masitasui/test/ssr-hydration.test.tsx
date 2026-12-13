import { describe, expect, it, vi } from 'vitest';
import { renderToString } from 'react-dom/server';
import { hydrateRoot } from 'react-dom/client';
import { act } from 'react';
import {
  Accordion,
  AccordionItem,
  Alert,
  Avatar,
  Badge,
  BentoGrid,
  BentoItem,
  Breadcrumb,
  BreadcrumbItem,
  Button,
  Card,
  CardBody,
  CardHeader,
  Checkbox,
  Container,
  CountUp,
  Divider,
  Flex,
  GlitchText,
  Grid,
  HealthBar,
  Input,
  MasitasProvider,
  PixelAvatar,
  PixelBackground,
  PixelBarChart,
  PixelCard,
  PixelIcon,
  PixelWindow,
  Progress,
  Select,
  Skeleton,
  Spinner,
  Stack,
  StatCard,
  Switch,
  Tab,
  TabList,
  TabPanel,
  Tabs,
  ToastProvider,
  Typewriter,
} from '../src';

function SsrShowcase() {
  return (
    <MasitasProvider defaultTheme="light">
      <ToastProvider>
        <Container size="md">
          <Stack gap={4}>
            <Breadcrumb>
              <BreadcrumbItem href="/">Inicio</BreadcrumbItem>
              <BreadcrumbItem current>SSR</BreadcrumbItem>
            </Breadcrumb>
            <Flex gap={2} align="center">
              <Button>Guardar</Button>
              <Badge tone="primary">v0.2.0</Badge>
              <Avatar name="MasitasIA" />
              <PixelAvatar seed="ssr" />
              <PixelIcon name="star" />
              <Spinner label="Cargando" />
            </Flex>
            <Alert tone="info" title="SSR activo">
              Renderizado en servidor sin acceso a window.
            </Alert>
            <Card>
              <CardHeader title="Formulario" />
              <CardBody>
                <Stack gap={2}>
                  <Input aria-label="Nombre" defaultValue="Masitas" />
                  <Select
                    aria-label="Modo"
                    defaultValue="a"
                    options={[
                      { value: 'a', label: 'A' },
                      { value: 'b', label: 'B' },
                    ]}
                  />
                  <Checkbox label="Aceptar" defaultChecked />
                  <Switch label="Activar" defaultChecked />
                </Stack>
              </CardBody>
            </Card>
            <Tabs defaultValue="uno">
              <TabList aria-label="Secciones">
                <Tab value="uno">Uno</Tab>
                <Tab value="dos">Dos</Tab>
              </TabList>
              <TabPanel value="uno">Contenido 1</TabPanel>
              <TabPanel value="dos">Contenido 2</TabPanel>
            </Tabs>
            <Accordion>
              <AccordionItem title="Detalle">Texto oculto</AccordionItem>
            </Accordion>
            <Divider variant="pixel" />
            <Grid columns={2} gap={3}>
              <StatCard label="TESTS" value={<CountUp to={42} />} />
              <PixelCard title="Carta" rarity="rare" />
            </Grid>
            <BentoGrid columns={2}>
              <BentoItem title="Bento" description="Descripción" />
            </BentoGrid>
            <PixelWindow title="demo.tsx">
              <HealthBar value={4} max={5} label="Vida" />
              <Progress value={60} label="Progreso" />
              <Skeleton width="100%" height={16} />
              <GlitchText text="PIXEL" />
              <Typewriter text="Hola SSR" />
              <PixelBarChart data={[{ label: 'A', value: 10 }]} />
            </PixelWindow>
            <PixelBackground variant="grid">
              <span>Fondo</span>
            </PixelBackground>
          </Stack>
        </Container>
      </ToastProvider>
    </MasitasProvider>
  );
}

describe('SSR e hidratación en React', () => {
  it('renderiza en servidor con renderToString sin errores', () => {
    const html = renderToString(<SsrShowcase />);
    expect(html).toContain('Guardar');
    expect(html).toContain('SSR activo');
    expect(html).toContain('v0.2.0');
  });

  it('hidrata el HTML renderizado en servidor sin warnings de hydration mismatch', async () => {
    const html = renderToString(<SsrShowcase />);
    const container = document.createElement('div');
    container.innerHTML = html;
    document.body.appendChild(container);

    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    let root: ReturnType<typeof hydrateRoot> | null = null;
    try {
      await act(async () => {
        root = hydrateRoot(container, <SsrShowcase />);
      });
      const hydrationErrors = errorSpy.mock.calls.filter((args) =>
        args.some((arg) => typeof arg === 'string' && /hydrat/i.test(arg)),
      );
      expect(hydrationErrors).toHaveLength(0);
      expect(container.textContent).toContain('Guardar');
    } finally {
      if (root) {
        await act(async () => {
          root!.unmount();
        });
      }
      errorSpy.mockRestore();
      container.remove();
    }
  });
});
